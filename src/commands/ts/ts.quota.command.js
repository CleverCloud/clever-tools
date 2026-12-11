import { getMateriaTsUsage } from '../../clever-client/materia-ts.js';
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
  description: 'Show the quotas of a Materia TS add-on and how much of them it uses',
  since: null,
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { org, format } = options;
    const { ownerId, materiaTsId } = await resolveMateriaTs(materiaTsIdOrName, org);

    const usage = await getMateriaTsUsage({ ownerId, materiaTsId }).then(sendToApi);

    if (format === 'json') {
      Logger.printJson({ activeSeries: usage.activeSeries, pointsPerDay: usage.pointsPerDay });
      return;
    }

    Logger.println(
      formatBorderedTable([
        ['QUOTA', 'LIMIT', 'USED', 'MEASURED AT'],
        quotaRow('Active series per month', usage.activeSeries),
        quotaRow('Points per day', usage.pointsPerDay),
      ]),
    );
  },
});

/**
 * @param {string} label
 * @param {{ limit: number, used?: number|null, measuredAt?: string|null }} quota
 * @returns {Array<string|number>}
 */
function quotaRow(label, quota) {
  return [
    label,
    styleText('yellow', String(quota.limit)),
    quota.used != null ? styleText('yellow', String(quota.used)) : styleText('grey', 'unknown'),
    quota.measuredAt != null ? formatDate(quota.measuredAt) : '-',
  ];
}
