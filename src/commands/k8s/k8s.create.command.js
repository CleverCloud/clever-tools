import { z } from 'zod';
import { printK8sLogo } from '../../lib/ascii.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { NODE_AUTOPROVISIONING_DEFAULTS, k8sCreate, k8sGetCluster, k8sGetPlatformProduct } from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { flavorCount } from '../../parsers.js';
import { orgaIdOrNameOption, skipConfirmationOption, tagsOption } from '../global.options.js';

const DEPLOY_POLL_DELAY_MS = 10000;

export const k8sCreateCommand = defineCommand({
  description: 'Create a Kubernetes cluster',
  since: '4.3.0',
  examples: [
    'clever k8s create myCluster',
    '',
    '# Node auto-provisioning adds and removes worker nodes as workloads need them. It starts with',
    '# a default NodePool and CleverNodeClass, clever-general-purpose: edit them or add your own,',
    '# see https://github.com/CleverCloud/karpenter-provider-clever-cloud/blob/master/examples/README.md',
    'clever k8s create myCluster --node-autoprovisioning',
  ],
  options: {
    clusterVersion: defineOption({
      name: 'cluster-version',
      schema: z.string().optional(),
      description: 'Kubernetes version to deploy (e.g.: 1.36)',
      placeholder: 'cluster-version',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return product.versions?.available ?? [];
      },
    }),
    description: defineOption({
      name: 'description',
      schema: z.string().optional(),
      description: 'Free-form cluster description',
      placeholder: 'description',
    }),
    tags: tagsOption,
    nodeAutoprovisioning: defineOption({
      name: 'node-autoprovisioning',
      schema: z.boolean().default(false),
      description:
        'Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them',
    }),
    persistentStorage: defineOption({
      name: 'persistent-storage',
      schema: z.boolean().default(false),
      description: 'Enable persistent storage (Ceph CSI)',
    }),
    topology: defineOption({
      name: 'topology',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description: 'Cluster topology (must be set with --flavor and --replication-factor)',
      placeholder: 'topology',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return (product.topologies ?? []).map((t) => t.topology);
      },
    }),
    flavor: defineOption({
      name: 'flavor',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description: 'Control plane flavor',
      placeholder: 'flavor',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return (product.flavors ?? []).map((f) => f.name);
      },
    }),
    replicationFactor: defineOption({
      name: 'replication-factor',
      schema: z.coerce.number().int().optional(),
      description: 'Control plane replication factor',
      placeholder: 'replication-factor',
    }),
    nodeGroup: defineOption({
      name: 'nodegroup',
      schema: z.string().transform(flavorCount).optional(),
      description: 'Initial node group (format: <flavor>:<count>, e.g.: XS:3)',
      placeholder: 'flavor:count',
    }),
    yes: skipConfirmationOption,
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
      description: 'Kubernetes cluster name',
      placeholder: 'cluster-name',
    }),
  ],
  async handler(options, ...args) {
    const clusterName = args[0];
    const orgIdOrName = options.org;

    try {
      const cluster = await k8sCreate(clusterName, orgIdOrName, {
        version: options.clusterVersion,
        description: options.description,
        tags: options.tags,
        nodeAutoprovisioning: options.nodeAutoprovisioning,
        persistentStorage: options.persistentStorage,
        topology: options.topology,
        flavor: options.flavor,
        replicationFactor: options.replicationFactor,
        nodeGroup: options.nodeGroup,
        yes: options.yes,
      });

      const withNap = options.nodeAutoprovisioning ? NODE_AUTOPROVISIONING_DEFAULTS : '';
      if (options.watch) {
        printK8sLogo();

        let deployedCluster = cluster;
        while (deployedCluster.status !== 'ACTIVE' && deployedCluster.status !== 'FAILED') {
          Logger.println(
            `⏳ Cluster status: ${styleText('yellow', deployedCluster.status)}. Waiting for ${DEPLOY_POLL_DELAY_MS / 1000}s before checking again...`,
          );
          await new Promise((resolve) => setTimeout(resolve, DEPLOY_POLL_DELAY_MS));

          deployedCluster = await k8sGetCluster(orgIdOrName, { clusterId: cluster.id });
        }

        Logger.println('');
        switch (deployedCluster.status) {
          case 'ACTIVE':
            Logger.printSuccess(
              `Cluster ${styleText('green', `${deployedCluster.name} (${deployedCluster.id})`)} deployed successfully${withNap}`,
            );
            break;
          case 'FAILED':
            throw new Error(
              `Cluster ${styleText('red', `${deployedCluster.name} (${deployedCluster.id})`)} deployment failed`,
            );
          default:
            throw new Error(`Unexpected cluster status: ${deployedCluster.status}`);
        }
      } else {
        Logger.println(
          `🚀 Cluster ${styleText('white', `${cluster.name} (${cluster.id})`)} is being deployed${withNap}`,
        );
      }

      const orgMessageComplement = orgIdOrName ? `--org "${orgIdOrName.orga_id || orgIdOrName.orga_name}"` : '';

      Logger.println('');
      Logger.println(
        `You can get its information with ${styleText('blue', `clever k8s get ${cluster.id} ${orgMessageComplement}`)}`,
      );
    } catch (error) {
      if (error.responseBody?.code === 'clever.core.quota-exceeded') {
        throw new Error(
          'Failed to create Kubernetes cluster: your quota exceeded, contact support to increase your quota',
        );
      } else {
        throw new Error(error.message);
      }
    }
  },
});
