import { defineCommand } from '../../lib/define-command.js';

export const tsCommand = defineCommand({
  description: 'Manage Materia TS add-ons: their quotas, tokens and statistics',
  since: null,
  isExperimental: true,
  featureFlag: 'ts',
});
