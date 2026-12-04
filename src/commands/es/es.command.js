import { defineCommand } from '../../lib/define-command.js';

export const esCommand = defineCommand({
  description: 'Manage Elasticsearch clusters',
  since: null,
  isExperimental: true,
  featureFlag: 'es',
});
