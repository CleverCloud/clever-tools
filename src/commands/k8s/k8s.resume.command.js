import { defineCommand } from '../../lib/define-command.js';
import { assertK8sClusterNotDeleted, followK8sOperation, k8sGetClusterRef, k8sResume } from '../../lib/k8s.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { drainPolicyOption, watchOption } from './k8s.options.js';

export const k8sResumeCommand = defineCommand({
  description: 'Resume a failed Kubernetes cluster: retry the operation that failed',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    drainPolicy: {
      ...drainPolicyOption,
      description:
        'For a failed redeployment or upgrade, what to do with a node whose pods will not leave: strict keeps it and fails (default, whatever the failed operation used), force deletes it after a shorter deadline',
    },
    watch: watchOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, drainPolicy, watch } = options;

    const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
    assertK8sClusterNotDeleted(ref.cluster, 'resumed');

    await k8sResume(ref, drainPolicy);
    // A creation brings the cluster ACTIVE before its node groups, which are waited for as with create --watch. The
    // other operations keep the cluster busy until their node groups are done. Without a recorded failure, the API
    // resumes the creation
    const operation = ref.cluster.failure?.operation;
    const withNodeGroups = operation == null || operation === 'CLUSTER_CREATE';
    await followK8sOperation(ref, orgIdOrName, { watch, operation: 'retry', started: 'resumed', withNodeGroups });
  },
});
