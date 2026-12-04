import { z } from 'zod';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import {
  esCreateCluster,
  esListPlans,
  esListVersions,
  esResolveNetworkGroupId,
  esWaitForDeployment,
  formatEsVersion,
  parseEsVersion,
} from '../../lib/elasticsearch.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { getOwnerIdFromOrgIdOrName } from '../../models/ids-resolver.js';
import { orgaIdOrNameOption } from '../global.options.js';

export const esCreateCommand = defineCommand({
  description: 'Create an Elasticsearch cluster',
  since: null,
  options: {
    plan: defineOption({
      name: 'plan',
      schema: z.string(),
      description: 'Plan of each node, see `clever es plans` (e.g.: M)',
      placeholder: 'plan',
      complete: async () => {
        const plans = await esListPlans();
        return plans.map((plan) => plan.name);
      },
    }),
    nodes: defineOption({
      name: 'nodes',
      schema: z.coerce.number().int().default(3),
      description: 'Number of nodes (3 minimum)',
      placeholder: 'nodes',
    }),
    esVersion: defineOption({
      name: 'es-version',
      schema: z.string().transform((value, ctx) => {
        try {
          return parseEsVersion(value);
        } catch (error) {
          ctx.addIssue({ code: 'custom', message: error.message });
          return z.NEVER;
        }
      }),
      description: 'Elasticsearch version, full or partial, see `clever es versions` (e.g.: 9, 9.4, 9.4.9)',
      placeholder: 'es-version',
      complete: async () => {
        const versions = await esListVersions();
        return versions.map(formatEsVersion);
      },
    }),
    networkGroup: defineOption({
      name: 'network-group',
      schema: z.string().optional(),
      description: 'Network Group to join by its ID or label (by default, a Network Group is created with the cluster)',
      placeholder: 'ng-id|ng-label',
    }),
    watch: defineOption({
      name: 'watch',
      schema: z.boolean().default(false),
      description: 'Watch the deployment until the cluster is deployed',
      aliases: ['w'],
    }),
    org: orgaIdOrNameOption,
  },
  args: [
    defineArgument({
      schema: z.string(),
      description: 'Elasticsearch cluster name',
      placeholder: 'cluster-name',
    }),
  ],
  async handler(options, name) {
    const { plan, nodes, esVersion, networkGroup, watch, org: orgIdOrName } = options;

    const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
    const networkGroupId = networkGroup != null ? await esResolveNetworkGroupId(orgIdOrName, networkGroup) : undefined;

    const cluster = await esCreateCluster(ownerId, {
      name,
      plan,
      numberOfNodes: nodes,
      version: esVersion,
      ...(networkGroupId != null && { networkGroupId }),
    });

    const display = `${cluster.name} (${cluster.id})`;
    Logger.printSuccess(`Cluster ${styleText('green', display)} created, deployment in progress`);

    if (watch) {
      const deployedCluster = await esWaitForDeployment(ownerId, cluster);

      Logger.println('');
      if (deployedCluster.deploymentStatus !== 'deployed') {
        throw new Error(
          `Cluster ${styleText('red', display)} deployment ${deployedCluster.deploymentStatus}, contact the support with the cluster ID`,
        );
      }
      Logger.printSuccess(`Cluster ${styleText('green', display)} deployed successfully`);
    }

    const orgMessageComplement = orgIdOrName ? ` --org "${orgIdOrName.orga_id ?? orgIdOrName.orga_name}"` : '';
    Logger.println('');
    Logger.println(
      `You can get its information with ${styleText('blue', `clever es get ${cluster.id}${orgMessageComplement}`)}`,
    );
  },
});
