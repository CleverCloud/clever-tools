import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { DEFAULT_K8S_CREDENTIAL_VALIDITY, k8sGetCredential } from '../../lib/k8s-credential.js';
import { resolveK8sCluster } from '../../lib/k8s.js';
import { formatExecCredential } from '../../lib/kubeconfig.js';
import { isoDuration } from '../../parsers.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { endpointOption } from './k8s.options.js';

export const k8sExecCredentialCommand = defineCommand({
  description:
    'Print a short-lived cluster-admin certificate for kubectl, which runs this command by itself with a kubeconfig of k8s get-kubeconfig --exec',
  since: null,
  options: {
    endpoint: endpointOption,
    validity: defineOption({
      name: 'validity',
      schema: z.string().transform(isoDuration).default(DEFAULT_K8S_CREDENTIAL_VALIDITY),
      description:
        'How long each certificate is valid, from 5 minutes to 30 days, e.g.: PT8H, 8h or P7D. A new one replaces it before it expires',
      placeholder: 'validity',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { endpoint, validity, org } = options;
    const ref = await resolveK8sCluster(org, clusterIdOrName);
    const credential = await k8sGetCredential(ref, org, { endpoint, validity });
    const output = `${JSON.stringify(formatExecCredential(credential), null, 2)}\n`;
    // Not through the Logger: for this command, initial-setup.js sends all the rest to stderr
    await new Promise((resolve) => process.stdout.write(output, resolve));
    // kubectl waits for the end of the process, and the connection to a proxy that never answers holds it for 5 minutes.
    // The output is flushed at this point, so process.exit() cannot cut it
    process.exit();
  },
});
