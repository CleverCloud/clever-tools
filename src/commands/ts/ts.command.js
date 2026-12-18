import { defineCommand } from '../../lib/define-command.js';

export const tsCommand = defineCommand({
  description: 'Manage Materia TS add-ons: their quotas, tokens and statistics',
  since: '5.8.0',
  isExperimental: true,
  featureFlag: 'ts',
});
