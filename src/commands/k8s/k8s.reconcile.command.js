import { defineCommand } from '../../lib/define-command.js';
import { assertK8sClusterNotDeleted, followK8sOperation, k8sGetClusterRef, k8sReconcile } from '../../lib/k8s.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { watchOption } from './k8s.options.js';

export const k8sReconcileCommand = defineCommand({
  description:
    'Reinstall the components Clever Cloud manages in a Kubernetes cluster (network, DNS, storage, monitoring…) and remove those of disabled features, reverting the changes made to them; nodes and workloads are not touched',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    watch: watchOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, watch } = options;

    const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
    assertK8sClusterNotDeleted(ref.cluster, 'reconciled');

    await k8sReconcile(ref);
    // The API reconciles while a node group deploys or fails: only the cluster is waited for
    await followK8sOperation(ref, orgIdOrName, { watch, operation: 'reconciliation', started: 'reconciled' });
  },
});
