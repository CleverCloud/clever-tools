import { z } from 'zod';
import { getMateriaTs, updateMateriaTs } from '../../clever-client/materia-ts.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsQuotaSetCommand = defineCommand({
  description: 'Change the quotas of a Materia TS add-on',
  since: null,
  options: {
    maxActiveSeries: defineOption({
      name: 'max-active-series',
      schema: z.coerce.number().int().positive().optional(),
      description: 'Distinct series the add-on can write to in a calendar month (UTC)',
      placeholder: 'count',
    }),
    maxPointsPerDay: defineOption({
      name: 'max-points-per-day',
      schema: z.coerce.number().int().positive().optional(),
      description: 'Data points the add-on can write per day, enforced as a sustained rate',
      placeholder: 'count',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { maxActiveSeries, maxPointsPerDay, org, format } = options;

    const operations = [
      { path: '/maxActiveSeries', value: maxActiveSeries },
      { path: '/maxPointsPerDay', value: maxPointsPerDay },
    ]
      .filter(({ value }) => value != null)
      .map(({ path, value }) => ({ op: 'replace', path, value }));

    if (operations.length === 0) {
      throw new Error(
        `Give at least one quota to change: ${styleText('blue', '--max-active-series')} or ${styleText('blue', '--max-points-per-day')}`,
      );
    }

    const { ownerId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);
    const previous = await getMateriaTs({ ownerId, materiaTsId }).then(sendToApi);
    const updated = await updateMateriaTs({ ownerId, materiaTsId }, operations).then(sendToApi);

    if (format === 'json') {
      Logger.printJson({ maxActiveSeries: updated.maxActiveSeries, maxPointsPerDay: updated.maxPointsPerDay });
      return;
    }

    Logger.println(`${styleText('green', '✔')} Quotas of ${styleText('green', name)} updated`);
    Logger.println(`  - Active series per month: ${change(previous.maxActiveSeries, updated.maxActiveSeries)}`);
    Logger.println(`  - Points per day: ${change(previous.maxPointsPerDay, updated.maxPointsPerDay)}`);
    Logger.println('The platform applies them at its next quota synchronisation.');
  },
});

/**
 * @param {number} before
 * @param {number} after
 * @returns {string} The new value, after the previous one when it changed
 */
function change(before, after) {
  return before === after
    ? styleText('yellow', String(after))
    : `${styleText('grey', String(before))} → ${styleText('yellow', String(after))}`;
}
