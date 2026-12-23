import { z } from 'zod';
import { defineOption } from '../../lib/define-option.js';

/**
 * A ceiling given as a whole number, or `none` for no ceiling. `none` stays a string: an absent option is `null`
 * @param {string} unit
 */
function ceilingSchema(unit) {
  return z
    .string()
    .regex(/^(none|\d+)$/, `Must be a whole number of ${unit} or "none"`)
    .transform((value) => (value === 'none' ? 'none' : Number(value)))
    .optional();
}

/**
 * The value to send for a ceiling option: `undefined` when absent, `null` to remove the ceiling
 * @param {number|'none'|null|undefined} value
 * @returns {number|null|undefined}
 */
export function toCeiling(value) {
  if (value == null) {
    return undefined;
  }
  return value === 'none' ? null : value;
}

export const endpointOption = defineOption({
  name: 'endpoint',
  schema: z.enum(['public', 'network-group']).optional(),
  description:
    'Address of the API server the kubeconfig points at: its public address (default), or its address in the Network Group of the cluster',
  placeholder: 'endpoint',
});

export const maxCpuOption = defineOption({
  name: 'max-cpu',
  schema: ceilingSchema('vCPUs'),
  description: 'Most vCPUs the worker nodes of the cluster may total, or "none" for no ceiling',
  placeholder: 'vcpus|none',
});

export const maxRamOption = defineOption({
  name: 'max-ram',
  schema: ceilingSchema('GB'),
  description: 'Most RAM, in GB (10^9 bytes), the worker nodes of the cluster may total, or "none" for no ceiling',
  placeholder: 'gb|none',
});

export const drainPolicyOption = defineOption({
  name: 'drain-policy',
  // The API lists the values in its OpenAPI schema only (DrainPolicy)
  schema: z
    .enum(['strict', 'force'])
    .transform((value) => /** @type {'STRICT'|'FORCE'} */ (value.toUpperCase()))
    .optional(),
  description:
    'What to do with a node whose pods will not leave: strict keeps it and fails (default), force deletes it after a shorter deadline',
  placeholder: 'drain-policy',
});

export const workersOption = defineOption({
  name: 'workers',
  schema: z.boolean().default(false),
  description: 'Also report the Kubernetes version the worker nodes run',
});

export const watchOption = defineOption({
  name: 'watch',
  schema: z.boolean().default(false),
  description: 'Wait until the cluster is ACTIVE again',
  aliases: ['w'],
});
