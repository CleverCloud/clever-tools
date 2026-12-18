import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { k8sGetKubeconfig, resolveK8sCluster } from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

// The API names its kubeconfig variants after the address they point at
const KUBECONFIG_ENDPOINTS = {
  public: 'LOADBALANCER',
  'network-group': 'NETWORKGROUP',
};

export const k8sGetKubeconfigCommand = defineCommand({
  description: 'Print a kubeconfig of a Kubernetes cluster, with a new cluster-admin certificate to keep secret',
  since: '4.3.0',
  options: {
    endpoint: defineOption({
      name: 'endpoint',
      schema: z
        .enum(['public', 'network-group'])
        .transform((endpoint) => /** @type {'LOADBALANCER'|'NETWORKGROUP'} */ (KUBECONFIG_ENDPOINTS[endpoint]))
        .optional(),
      description:
        'Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster',
      placeholder: 'endpoint',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const ref = await resolveK8sCluster(options.org, clusterIdOrName);
    let kubeconfig;
    try {
      kubeconfig = await k8sGetKubeconfig(ref, options.endpoint);
    } catch (error) {
      if (error.responseBody?.code === 'clever.kubernetes.kubeconfig-unavailable') {
        const getCommand = `clever k8s get ${ref.clusterId}${formatOrgOption(options.org)}`;
        throw new Error(`${error.message}, check its status with ${styleText('blue', getCommand)}`, { cause: error });
      }
      throw error;
    }
    Logger.println(kubeconfig);
  },
});
