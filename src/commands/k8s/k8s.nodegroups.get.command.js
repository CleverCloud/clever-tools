import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import {
  formatLastFailure,
  formatNodeGroupNextStep,
  k8sGetNodeGroupRef,
  k8sGetResolvedCluster,
} from '../../lib/k8s.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg, k8sNodeGroupIdOrNameArg } from './k8s.args.js';

export const k8sNodeGroupGetCommand = defineCommand({
  description: 'Get information about a Kubernetes node group',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [k8sIdOrNameArg, k8sNodeGroupIdOrNameArg],
  async handler(options, clusterIdOrName, nodeGroupIdOrName) {
    const { format, org: orgIdOrName } = options;
    const ref = await k8sGetNodeGroupRef(orgIdOrName, clusterIdOrName, nodeGroupIdOrName);
    const { nodeGroup } = ref;

    switch (format) {
      case 'json':
        Logger.printJson(nodeGroup);
        break;
      case 'human':
      default: {
        const overview = {
          Name: nodeGroup.name,
          ID: nodeGroup.id,
          Status: nodeGroup.status,
          Flavor: nodeGroup.flavor,
          Nodes: `${nodeGroup.currentNodeCount}/${nodeGroup.targetNodeCount}`,
          Created: formatDate(nodeGroup.createdAt),
        };
        const createdFmt = formatDate(nodeGroup.createdAt);
        const updatedFmt = nodeGroup.updatedAt != null ? formatDate(nodeGroup.updatedAt) : null;
        if (updatedFmt != null && updatedFmt !== createdFmt) {
          overview.Updated = updatedFmt;
        }
        if (nodeGroup.description) {
          overview.Description = nodeGroup.description;
        }
        if (nodeGroup.tag) {
          overview.Tag = nodeGroup.tag;
        }
        console.table(overview);

        if (nodeGroup.failure != null) {
          Logger.println('');
          Logger.println(formatLastFailure(nodeGroup.failure));
          const undrainedNodes = nodeGroup.failure.undrainedNodes ?? [];
          if (undrainedNodes.length > 0) {
            Logger.println('');
            Logger.println(`🚧 Nodes that would not drain (${undrainedNodes.length})`);
            console.table(
              Object.fromEntries(
                undrainedNodes.map((node) => [node.name, { Outcome: node.outcome, Detail: formatDrainDetail(node) }]),
              ),
            );
          }
          if (nodeGroup.status === 'FAILED') {
            // What to do depends on the cluster: a FAILED one is resumed first
            const cluster = await k8sGetResolvedCluster(ref, false);
            Logger.println('');
            Logger.println(formatNodeGroupNextStep(cluster, nodeGroup, orgIdOrName));
          }
        }

        const labels = Object.entries(nodeGroup.labels ?? {});
        if (labels.length > 0) {
          Logger.println('');
          Logger.println(`🏷️  Labels (${labels.length})`);
          console.table(Object.fromEntries(labels.map(([k, v]) => [k, { Value: v }])));
        }

        const taints = nodeGroup.taints ?? [];
        if (taints.length > 0) {
          Logger.println('');
          Logger.println(`🚫 Taints (${taints.length})`);
          console.table(Object.fromEntries(taints.map((t) => [t.key, { Value: t.value ?? '-', Effect: t.effect }])));
        }
        break;
      }
    }
  },
});

/**
 * Why a node did not drain: the pods it kept, and the reason the API gives
 * @param {{ pods?: string[], attachments?: string[], reason?: string, detail?: string }} node
 * @returns {string}
 */
function formatDrainDetail(node) {
  const parts = [];
  if (node.pods?.length) {
    parts.push(node.pods.join(', '));
  }
  if (node.attachments?.length) {
    parts.push(node.attachments.join(', '));
  }
  if (node.reason != null) {
    parts.push(node.reason);
  }
  if (node.detail != null) {
    parts.push(node.detail);
  }
  return parts.join(': ') || '-';
}
