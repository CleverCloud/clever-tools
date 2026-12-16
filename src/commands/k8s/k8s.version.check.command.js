import { defineCommand } from '../../lib/define-command.js';
import { k8sCheckVersion } from '../../lib/k8s.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { workersOption } from './k8s.options.js';

export const k8sVersionCheckCommand = defineCommand({
  description: 'Check the version of a Kubernetes cluster, and offer to upgrade it',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
    workers: workersOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { format, org: orgIdOrName, workers } = options;
    await k8sCheckVersion(orgIdOrName, clusterIdOrName, format, workers);
  },
});
