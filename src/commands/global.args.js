import { z } from 'zod';
import { defineArgument } from '../lib/define-argument.js';
import { addonIdOrName, appIdOrName, orgaIdOrName } from '../parsers.js';

export const addonIdOrNameArg = defineArgument({
  schema: z.string().transform(addonIdOrName),
  description: 'Add-on ID (or name, if unambiguous)',
  placeholder: 'addon-id|addon-name',
});

export const envVariableNameArg = defineArgument({
  schema: z.string(),
  description: 'Name of the environment variable',
  placeholder: 'variable-name',
});

export const envVariableValueArg = defineArgument({
  schema: z.string(),
  description: 'Value of the environment variable',
  placeholder: 'variable-value',
});

export const appIdOrNameArg = defineArgument({
  schema: z.string().transform(appIdOrName),
  description: 'Application ID (or name, if unambiguous)',
  placeholder: 'app-id|app-name',
});

export const aliasArg = defineArgument({
  schema: z.string(),
  description: 'Application alias',
  placeholder: 'app-alias',
});

export const notificationNameArg = defineArgument({
  schema: z.string(),
  description: 'Notification name',
  placeholder: 'name',
});

export const notificationIdArg = defineArgument({
  schema: z.string(),
  description: 'Notification ID',
  placeholder: 'notification-id',
});

export const orgaIdOrNameArg = defineArgument({
  schema: z.string().min(1, 'Cannot be empty').transform(orgaIdOrName),
  description: 'Organisation ID (or exact name, if unambiguous)',
  placeholder: 'org-id|org-name',
});

export const tagArg = defineArgument({
  // The API accepts any tag, commas and spaces included, but `.` and `..` cannot be sent in the path of a request
  schema: z
    .string()
    .min(1, 'Tag must not be empty')
    .refine((tag) => tag !== '.' && tag !== '..', 'Tag must not be "." or ".."'),
  description: 'Tag',
  placeholder: 'tag',
});
