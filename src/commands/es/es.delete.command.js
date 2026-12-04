import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { esDeleteCluster, esResolveCluster, esWaitForDeletion } from '../../lib/elasticsearch.js';
import { ask, assertInteractiveTerminal } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { esClusterIdOrNameArg } from './es.args.js';

export const esDeleteCommand = defineCommand({
  description: 'Delete an Elasticsearch cluster',
  since: null,
  options: {
    org: orgaIdOrNameOption,
    yes: skipConfirmationOption,
    watch: defineOption({
      name: 'watch',
      schema: z.boolean().default(false),
      description: 'Watch the deletion until the cluster is gone',
      aliases: ['w'],
    }),
  },
  args: [esClusterIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, yes, watch } = options;

    const { ownerId, cluster } = await esResolveCluster(orgIdOrName, clusterIdOrName);
    const display = `${cluster.name} (${cluster.id})`;

    if (!yes) {
      assertInteractiveTerminal('Use --yes to skip the confirmation.');
      const networkGroupWarning =
        cluster.networkGroupOrigin === 'SYSTEM_CREATED'
          ? ` Its Network Group ${cluster.networkGroupId} was created with it and will be deleted too.`
          : '';
      const proceed = await ask(
        `Are you sure you want to delete the Elasticsearch cluster ${styleText('blue', cluster.name)}? All its data will be lost immediately and permanently.${networkGroupWarning}`,
        false,
      );
      if (!proceed) {
        Logger.println('Elasticsearch cluster deletion cancelled');
        return;
      }
    }

    await esDeleteCluster(ownerId, cluster.id);
    Logger.printSuccess(`Elasticsearch cluster ${styleText('green', display)} deletion started`);

    if (watch) {
      const remainingCluster = await esWaitForDeletion(ownerId, cluster);

      Logger.println('');
      if (remainingCluster != null) {
        throw new Error(
          `Cluster ${styleText('red', display)} deletion ${remainingCluster.deploymentStatus}, contact the support with the cluster ID`,
        );
      }
      Logger.printSuccess(`Elasticsearch cluster ${styleText('green', display)} successfully deleted`);
    }
  },
});
