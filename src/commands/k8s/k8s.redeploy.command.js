import { defineCommand } from '../../lib/define-command.js';
import { assertK8sClusterNotDeleted, followK8sOperation, k8sGetClusterRef, k8sRedeploy } from '../../lib/k8s.js';
import { ask, assertCanConfirm } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { drainPolicyOption, watchOption } from './k8s.options.js';

export const k8sRedeployCommand = defineCommand({
  description:
    'Redeploy a Kubernetes cluster: replace every machine, the control plane then the worker nodes, without changing its version or shape',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    drainPolicy: drainPolicyOption,
    watch: watchOption,
    yes: skipConfirmationOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, drainPolicy, watch, yes } = options;

    const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
    const { cluster } = ref;
    assertK8sClusterNotDeleted(cluster, 'redeployed');

    if (!yes) {
      const display = `${cluster.name} (${cluster.id})`;
      const allInOne =
        cluster.topologyConfig?.topology === 'ALL_IN_ONE'
          ? ' The API server is unreachable for a few seconds, and the pods running on the control plane restart.'
          : '';
      // Printed first: a script or an agent that cannot confirm still learns it
      Logger.println(
        styleText(
          'yellow',
          `⚠️  Every machine of the cluster is replaced: the control plane, then each worker node, one at a time; their pods move to the new nodes.${allInOne}`,
        ),
      );
      assertCanConfirm();
      const proceed = await ask(
        `Are you sure you want to redeploy the Kubernetes cluster ${styleText('blue', display)}?`,
        false,
      );
      if (!proceed) {
        Logger.println('Kubernetes cluster redeployment cancelled');
        return;
      }
    }

    await k8sRedeploy(ref, drainPolicy);
    // The API refuses a redeploy unless every node group can roll: a failed one stops the watch
    await followK8sOperation(ref, orgIdOrName, {
      watch,
      operation: 'redeployment',
      started: 'redeployed',
      withNodeGroups: true,
    });
  },
});
