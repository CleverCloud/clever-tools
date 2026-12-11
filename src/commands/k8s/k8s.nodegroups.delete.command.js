import { defineCommand } from '../../lib/define-command.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { K8S_NODE_GROUP_DELETION_STATUSES, k8sDeleteNodeGroup, k8sGetNodeGroupRef } from '../../lib/k8s.js';
import { ask, assertCanConfirm } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { k8sIdOrNameArg, k8sNodeGroupIdOrNameArg } from './k8s.args.js';

export const k8sNodeGroupDeleteCommand = defineCommand({
  description: 'Delete a node group from a Kubernetes cluster',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    yes: skipConfirmationOption,
  },
  args: [k8sIdOrNameArg, k8sNodeGroupIdOrNameArg],
  async handler(options, clusterIdOrName, nodeGroupIdOrName) {
    const { org: orgIdOrName, yes } = options;

    const ref = await k8sGetNodeGroupRef(orgIdOrName, clusterIdOrName, nodeGroupIdOrName);
    const { nodeGroup } = ref;
    const display = `${nodeGroup.name} (${nodeGroup.id})`;

    if (K8S_NODE_GROUP_DELETION_STATUSES.includes(nodeGroup.status)) {
      const state = nodeGroup.status === 'DELETED' ? 'is already deleted' : 'is already being deleted';
      Logger.println(`Node group ${styleText('blue', display)} ${state}`);
      return;
    }

    if (!yes) {
      assertCanConfirm();
      const proceed = await ask(
        `Are you sure you want to delete the node group ${styleText('blue', display)} and its nodes?`,
        false,
      );
      if (!proceed) {
        Logger.println('Node group deletion cancelled');
        return;
      }
    }

    await k8sDeleteNodeGroup(ref);
    const command = `clever k8s nodegroups get ${ref.clusterId} ${nodeGroup.id}${formatOrgOption(orgIdOrName)}`;
    Logger.printSuccess(
      `Node group ${styleText('green', display)} is being deleted, follow it with ${styleText('blue', command)}`,
    );
  },
});
