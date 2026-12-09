import { z } from 'zod';
import { defineOption } from '../lib/define-option.js';
import { listAvailableAliases } from '../models/application.js';
import { listMetaEvents } from '../models/notification.js';
import { appIdOrName, date, orgaIdOrName } from '../parsers.js';

export const aliasOption = defineOption({
  name: 'alias',
  schema: z.string().optional(),
  description: 'Short name for the application',
  aliases: ['a'],
  placeholder: 'alias',
  complete: listAvailableAliases,
});

export const appIdOrNameOption = defineOption({
  name: 'app',
  schema: z.string().transform(appIdOrName).optional(),
  description: 'Application to manage by its ID (or name, if unambiguous)',
  placeholder: 'app-id|app-name',
});

export const logsFormatOption = defineOption({
  name: 'format',
  schema: z.enum(['human', 'json', 'json-stream']).default('human'),
  description: 'Output format',
  aliases: ['F'],
  placeholder: 'format',
});

export const accessLogsFormatOption = defineOption({
  name: 'format',
  schema: z.enum(['human', 'json', 'json-stream', 'clf']).default('human'),
  description: 'Output format (clf only outputs HTTP access logs)',
  aliases: ['F'],
  placeholder: 'format',
});

export const beforeOption = defineOption({
  name: 'before',
  schema: z.string().transform(date).optional(),
  description:
    'Fetch logs before this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)',
  aliases: ['until'],
  placeholder: 'before',
});

export const afterOption = defineOption({
  name: 'after',
  schema: z.string().transform(date).optional(),
  description: 'Fetch logs after this date/time (ISO8601 date, positive number in seconds, duration, e.g.: 1h, or now)',
  aliases: ['since'],
  placeholder: 'after',
});

export const addonIdOrRealIdOption = defineOption({
  name: 'addon',
  schema: z.string().optional(),
  description: 'Add-on ID or real ID',
  placeholder: 'addon-id',
});

export const orgaIdOrNameOption = defineOption({
  name: 'org',
  schema: z.string().transform(orgaIdOrName).optional(),
  description: 'Organisation to target by its ID (or name, if unambiguous)',
  aliases: ['o', 'owner'],
  placeholder: 'org-id|org-name',
});

export const humanJsonOutputFormatOption = defineOption({
  name: 'format',
  schema: z.enum(['human', 'json']).default('human'),
  description: 'Output format',
  aliases: ['F'],
  placeholder: 'format',
});

export const skipConfirmationOption = defineOption({
  name: 'yes',
  schema: z.boolean().default(false),
  description: 'Skip confirmation prompts',
  aliases: ['y'],
});

export const envFormatOption = defineOption({
  name: 'format',
  schema: z.enum(['human', 'json', 'shell']).default('human'),
  description: 'Output format',
  aliases: ['F'],
  placeholder: 'format',
});

export const aliasCreationOption = defineOption({
  name: 'alias',
  schema: z.string().optional(),
  description: 'Short name for the application',
  aliases: ['a'],
  placeholder: 'alias',
});

export const quietOption = defineOption({
  name: 'quiet',
  schema: z.boolean().default(false),
  description: "Don't show logs during deployment",
  aliases: ['q'],
});

export const followDeployLogsOption = defineOption({
  name: 'follow',
  schema: z.boolean().default(false),
  description: 'Continue to follow logs after deployment has ended',
  deprecated: 'use `--exit-on never` instead',
});

export const exitOnDeployOption = defineOption({
  name: 'exit-on',
  schema: z.enum(['deploy-start', 'deploy-end', 'never']).default('deploy-end'),
  description: 'Step at which the logs streaming is ended',
  aliases: ['e'],
  placeholder: 'step',
});

export const restartCommitOption = defineOption({
  name: 'commit',
  schema: z.string().optional(),
  description: 'Restart the application with a specific commit ID',
  placeholder: 'commit-id',
});

export const importAsJsonOption = defineOption({
  name: 'json',
  schema: z.boolean().default(false),
  description: 'Import variables as JSON (an array of { "name": "THE_NAME", "value": "THE_VALUE" } objects)',
});

export const targetVersionOption = defineOption({
  name: 'target',
  schema: z.string().optional(),
  description: 'Target version to upgrade to (e.g.: 24, 2.4, 2.4.1)',
  placeholder: 'version',
});

export const listAllNotificationsOption = defineOption({
  name: 'list-all',
  schema: z.boolean().default(false),
  description: "List all notifications for your user or for an organisation with the '--org' option",
});

export const notificationEventTypeOption = defineOption({
  name: 'event',
  schema: z
    .string()
    .transform((v) => v.split(','))
    .optional(),
  description: 'Restrict notifications to specific event types',
  placeholder: 'event-type',
  complete: listMetaEvents,
});

export const notificationScopeOption = defineOption({
  name: 'service',
  schema: z
    .string()
    .transform((v) => v.split(','))
    .optional(),
  description: 'Restrict notifications to specific applications and add-ons (requires --org)',
  placeholder: 'service-id',
});

export const helpOption = defineOption({
  name: 'help',
  schema: z.boolean().optional(),
  description: 'Display help about this program, as JSON with --format json',
  aliases: ['?'],
});

export const versionOption = defineOption({
  name: 'version',
  schema: z.boolean().optional(),
  description: 'Display the version of this program',
  aliases: ['V'],
});

export const colorOption = defineOption({
  name: 'color',
  schema: z.boolean().default(true),
  description: 'Choose whether to print colors or not. You can also use --no-color',
});

export const updateNotifierOption = defineOption({
  name: 'update-notifier',
  schema: z.boolean().default(true),
  description: 'Choose whether to use update notifier or not. You can also use --no-update-notifier',
});

export const verboseOption = defineOption({
  name: 'verbose',
  schema: z.boolean().default(false),
  description: 'Verbose output',
  aliases: ['v'],
});

// Repeatable: a single `--tag` gives a string, several give an array. The API accepts any tag, commas included
export const repeatableTagsSchema = z
  .union([z.string().min(1, 'Tag must not be empty'), z.array(z.string().min(1, 'Tag must not be empty'))])
  .transform((value) => [value].flat())
  .optional();

export const tagsFilterOption = defineOption({
  name: 'tag',
  schema: repeatableTagsSchema,
  description: 'Only list the resources with this tag, repeat --tag to require several tags',
  placeholder: 'tag',
});

export const tagsOption = defineOption({
  name: 'tag',
  // `.` and `..` could not be removed one by one afterwards, as they cannot be sent in the path of a request
  schema: repeatableTagsSchema.refine(
    (tags) => tags == null || !tags.some((tag) => tag === '.' || tag === '..'),
    'Tag must not be "." or ".."',
  ),
  description: 'Tag to set, repeat --tag to set several tags',
  placeholder: 'tag',
});
