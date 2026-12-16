import { z } from 'zod';
import { defineOption } from '../../lib/define-option.js';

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
