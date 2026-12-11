import { defineCommand } from '../../lib/define-command.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { K8S_CLUSTER_DELETION_STATUSES, k8sDelete, k8sGetClusterRef } from '../../lib/k8s.js';
import { ask, assertCanConfirm } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sDeleteCommand = defineCommand({
  description: 'Delete a Kubernetes cluster',
  since: '4.3.0',
  options: {
    org: orgaIdOrNameOption,
    yes: skipConfirmationOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, yes } = options;

    const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
    const { cluster } = ref;
    const display = `${cluster.name} (${cluster.id})`;

    if (K8S_CLUSTER_DELETION_STATUSES.includes(cluster.status)) {
      const state = cluster.status === 'DELETED' ? 'is already deleted' : 'is already being deleted';
      Logger.println(`Kubernetes cluster ${styleText('blue', display)} ${state}`);
      return;
    }

    if (!yes) {
      // Printed first: a script or an agent that cannot confirm still learns it
      Logger.println(
        styleText(
          'yellow',
          '⚠️  The Network Group of the cluster is deleted with it, when it was created with the cluster.',
        ),
      );
      assertCanConfirm();
      const proceed = await ask(
        `Are you sure you want to delete the Kubernetes cluster ${styleText('blue', display)}?`,
        false,
      );
      if (!proceed) {
        Logger.println('Kubernetes cluster deletion cancelled');
        return;
      }
    }

    await k8sDelete(ref);
    Logger.printSuccess(
      `Kubernetes cluster ${styleText('green', display)} is being deleted, follow it with ${styleText('blue', `clever k8s get ${cluster.id}${formatOrgOption(orgIdOrName)}`)}`,
    );
  },
});
