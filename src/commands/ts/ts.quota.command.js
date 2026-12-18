import { getMateriaTsQuotaBounds, getMateriaTsUsage } from '../../clever-client/materia-ts.js';
import { formatBorderedTable } from '../../format-table.js';
import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsQuotaCommand = defineCommand({
  description: 'Show the quotas of a Materia TS add-on, how much of them it uses and the limits it accepts',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { org, format } = options;
    const { ownerId, materiaTsId } = await resolveMateriaTs(materiaTsIdOrName, org);

    const [usage, bounds] = await Promise.all([
      getMateriaTsUsage({ ownerId, materiaTsId }).then(sendToApi),
      getMateriaTsQuotaBounds().then(sendToApi),
    ]);
    // The limits `clever ts quota set` accepts
    const activeSeries = {
      ...usage.activeSeries,
      minLimit: bounds.maxActiveSeries.min,
      maxLimit: bounds.maxActiveSeries.max,
    };
    const pointsPerDay = {
      ...usage.pointsPerDay,
      minLimit: bounds.maxPointsPerDay.min,
      maxLimit: bounds.maxPointsPerDay.max,
    };

    if (format === 'json') {
      Logger.printJson({ activeSeries, pointsPerDay });
      return;
    }

    Logger.println(
      formatBorderedTable([
        ['QUOTA', 'LIMIT', 'USED', 'MEASURED AT', 'ACCEPTED LIMITS'],
        quotaRow('Active series per month', activeSeries),
        quotaRow('Points per day', pointsPerDay),
      ]),
    );
  },
});

/**
 * @param {string} label
 * @param {{ limit: number, used?: number|null, measuredAt?: string|null, minLimit: number, maxLimit: number }} quota
 * @returns {Array<string|number>}
 */
function quotaRow(label, quota) {
  return [
    label,
    styleText('yellow', String(quota.limit)),
    quota.used != null ? styleText('yellow', String(quota.used)) : styleText('grey', 'unknown'),
    quota.measuredAt != null ? formatDate(quota.measuredAt) : '-',
    `${quota.minLimit} to ${quota.maxLimit}`,
  ];
}
