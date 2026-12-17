import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { k8sUpdateVersion } from '../../lib/k8s.js';
import { orgaIdOrNameOption, targetVersionOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { drainPolicyOption } from './k8s.options.js';

export const k8sVersionUpdateCommand = defineCommand({
  description: 'Update a Kubernetes cluster to a target version',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    target: targetVersionOption,
    scope: defineOption({
      name: 'scope',
      // The API lists the values in its OpenAPI schema only (OperationScope)
      schema: z
        .enum(['all', 'control-plane', 'workers'])
        .transform((scope) => /** @type {'ALL'|'CONTROL_PLANE'|'WORKERS'} */ (scope.toUpperCase().replaceAll('-', '_')))
        .optional(),
      description:
        'Part of the cluster to upgrade: all for the control plane then the workers (default), control-plane for the control plane only, workers for the workers only, to the version of the control plane',
      placeholder: 'scope',
    }),
    drainPolicy: drainPolicyOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { target, org: orgIdOrName, scope, drainPolicy } = options;
    await k8sUpdateVersion(orgIdOrName, clusterIdOrName, target, { scope, drainPolicy });
  },
});
