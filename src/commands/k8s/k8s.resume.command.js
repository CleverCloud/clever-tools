import { defineCommand } from '../../lib/define-command.js';
import { assertK8sClusterNotDeleted, followK8sOperation, k8sGetClusterRef, k8sResume } from '../../lib/k8s.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { drainPolicyOption } from './k8s.options.js';

export const k8sResumeCommand = defineCommand({
  description: 'Resume a failed Kubernetes cluster: retry the operation that failed',
  since: null,
  options: {
    org: orgaIdOrNameOption,
    drainPolicy: {
      ...drainPolicyOption,
      description:
        'For a failed redeployment or upgrade, what to do with a node whose pods will not leave: strict keeps it and fails (default, whatever the failed operation used), force deletes it after a shorter deadline',
    },
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, drainPolicy } = options;

    const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
    assertK8sClusterNotDeleted(ref.cluster, 'resumed');

    await k8sResume(ref, drainPolicy);
    await followK8sOperation(ref, orgIdOrName, { started: 'resumed' });
  },
});
