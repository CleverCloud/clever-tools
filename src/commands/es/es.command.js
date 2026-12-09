import { defineCommand } from '../../lib/define-command.js';

export const esCommand = defineCommand({
  description: 'Manage Elasticsearch clusters',
  since: '5.6.0',
  isExperimental: true,
  featureFlag: 'es',
});
