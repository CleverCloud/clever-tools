import { z } from 'zod';
import { config } from '../../config/config.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { DEFAULT_K8S_CREDENTIAL_VALIDITY } from '../../lib/k8s-credential.js';
import { assertK8sCredentialValidity, k8sGetKubeconfig, resolveK8sCluster } from '../../lib/k8s.js';
import { formatExecKubeconfig, readClientCredential } from '../../lib/kubeconfig.js';
import { Logger } from '../../logger.js';
import { isoDuration } from '../../parsers.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { endpointOption } from './k8s.options.js';

const INSTALL_HINT = `This cluster needs the Clever Cloud CLI: install clever-tools (${config.get('DOC_URL')}/cli/install/), then run "clever login" and "clever features enable k8s"`;

export const k8sGetKubeconfigCommand = defineCommand({
  description: 'Print a kubeconfig of a Kubernetes cluster, with a new cluster-admin certificate to keep secret',
  since: '4.3.0',
  options: {
    endpoint: endpointOption,
    exec: defineOption({
      name: 'exec',
      schema: z.boolean().default(false),
      description:
        'Print a kubeconfig without any secret instead: kubectl gets short-lived certificates from clever k8s exec-credential, with the Clever Cloud account of its user',
    }),
    validity: defineOption({
      name: 'validity',
      schema: z.string().transform(isoDuration).optional(),
      description: `How long the certificate is valid, from 5 minutes to 30 days, e.g.: PT8H, 8h or P7D (default: a long-lived certificate, ${DEFAULT_K8S_CREDENTIAL_VALIDITY} with --exec)`,
      placeholder: 'validity',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { endpoint, exec, org } = options;
    // With --exec, the certificate is not printed, but asking for one checks that kubectl will get the same
    const validity = options.validity ?? (exec ? DEFAULT_K8S_CREDENTIAL_VALIDITY : null);

    const ref = await resolveK8sCluster(org, clusterIdOrName);
    const kubeconfig = await k8sGetKubeconfig(ref, org, { endpoint, validity });
    if (validity != null) {
      assertK8sCredentialValidity(readClientCredential(kubeconfig), validity, ref);
    }

    if (exec) {
      const args = ['k8s', 'exec-credential', ref.clusterId, '--org', ref.ownerId, '--endpoint', endpoint ?? 'public'];
      const validityArgs = options.validity != null ? ['--validity', options.validity] : [];
      Logger.println(formatExecKubeconfig(kubeconfig, [...args, ...validityArgs], INSTALL_HINT));
    } else {
      Logger.println(kubeconfig);
    }
  },
});
