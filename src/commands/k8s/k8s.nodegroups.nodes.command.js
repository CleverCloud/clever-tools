import { z } from 'zod';
import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { k8sListNodeGroupNodes } from '../../lib/k8s.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg, k8sNodeGroupIdOrNameArg } from './k8s.args.js';

export const k8sNodeGroupNodesCommand = defineCommand({
  description: 'List the nodes of a Kubernetes node group, newest first',
  since: '5.8.0',
  options: {
    status: defineOption({
      name: 'status',
      schema: z
        .union([z.string(), z.array(z.string())])
        .transform((value) => [value].flat().map((status) => status.toUpperCase()))
        .optional(),
      description:
        'Only list the nodes with this status (DEPLOYING, DEPLOYED, READY, DRAINING, FAILED, DELETED), repeat --status to list several (default: every status but DELETED)',
      placeholder: 'status',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [k8sIdOrNameArg, k8sNodeGroupIdOrNameArg],
  async handler(options, clusterIdOrName, nodeGroupIdOrName) {
    const { format, org: orgIdOrName, status } = options;
    const nodes = await k8sListNodeGroupNodes(orgIdOrName, clusterIdOrName, nodeGroupIdOrName, status);

    switch (format) {
      case 'json':
        Logger.printJson(nodes);
        break;
      case 'human':
      default:
        if (nodes.length === 0) {
          Logger.println('🔎 No node found');
          return;
        }
        console.table(
          Object.fromEntries(
            nodes.map((node) => [
              node.id,
              {
                Name: node.name,
                Status: node.status,
                Flavor: node.flavor,
                Version: node.kubernetesVersion ?? '-',
                Created: node.createdAt != null ? formatDate(node.createdAt) : '-',
              },
            ]),
          ),
        );
        break;
    }
  },
});
