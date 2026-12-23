import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { assertK8sCredentialValidity, k8sGetKubeconfig, resolveK8sCluster } from '../../lib/k8s.js';
import { readClientCredential } from '../../lib/kubeconfig.js';
import { Logger } from '../../logger.js';
import { isoDuration } from '../../parsers.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sGetKubeconfigCommand = defineCommand({
  description: 'Print a kubeconfig of a Kubernetes cluster, with a new cluster-admin certificate to keep secret',
  since: '4.3.0',
  options: {
    endpoint: defineOption({
      name: 'endpoint',
      schema: z.enum(['public', 'network-group']).optional(),
      description:
        'Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster',
      placeholder: 'endpoint',
    }),
    validity: defineOption({
      name: 'validity',
      schema: z.string().transform(isoDuration).optional(),
      description:
        'How long the certificate is valid, from 5 minutes to 30 days, e.g.: PT8H, 8h or P7D (default: a long-lived certificate)',
      placeholder: 'validity',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { endpoint, validity, org } = options;
    const ref = await resolveK8sCluster(org, clusterIdOrName);
    const kubeconfig = await k8sGetKubeconfig(ref, org, { endpoint, validity });
    if (validity != null) {
      assertK8sCredentialValidity(readClientCredential(kubeconfig), validity, ref);
    }
    Logger.println(kubeconfig);
  },
});
