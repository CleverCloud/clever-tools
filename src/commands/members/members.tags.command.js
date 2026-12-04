import { defineCommand } from '../../lib/define-command.js';

export const membersTagsCommand = defineCommand({
  description: 'Manage the tags of the members of an organisation',
  since: null,
  isExperimental: true,
  featureFlag: 'tags',
});
