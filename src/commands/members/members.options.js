import { z } from 'zod';
import { defineOption } from '../../lib/define-option.js';
import { repeatableTagsSchema } from '../global.options.js';

const ROLES = /** @type {const} */ (['admin', 'manager', 'developer', 'accounting']);

export const ROLES_LIST = ROLES.join(', ');

/**
 * Role of a member, case insensitive, transformed to the upper case value of the API.
 */
export const roleSchema = z
  .string()
  .transform((value) => value.toLowerCase())
  .pipe(z.enum(ROLES))
  .transform((value) => /** @type {'ADMIN' | 'MANAGER' | 'DEVELOPER' | 'ACCOUNTING'} */ (value.toUpperCase()));

export const memberTagsFilterOption = defineOption({
  name: 'tag',
  schema: repeatableTagsSchema,
  description: 'Only list the members with this tag, repeat --tag to require several tags',
  placeholder: 'tag',
  featureFlag: 'tags',
});
