import { z } from 'zod';
import { getMateriaTsStats } from '../../clever-client/materia-ts.js';
import { formatBorderedTable } from '../../format-table.js';
import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { date, isoDuration } from '../../parsers.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

const BYTE_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];

export const tsStatsCommand = defineCommand({
  description:
    'Show the statistics of a Materia TS add-on, step by step: series, bytes stored, bytes read, points written',
  since: '5.8.0',
  options: {
    since: defineOption({
      name: 'after',
      schema: z.string().transform(date).optional(),
      description:
        'Start of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), three days before its end by default',
      aliases: ['since'],
      placeholder: 'after',
    }),
    until: defineOption({
      name: 'before',
      schema: z.string().transform(date).optional(),
      description:
        'End of the window (ISO8601 date, positive number in seconds, duration, e.g.: 1d), the end of the last complete step by default',
      aliases: ['until'],
      placeholder: 'before',
    }),
    interval: defineOption({
      name: 'interval',
      schema: z.string().transform(isoDuration).optional(),
      description:
        'Step (ISO 8601 duration, duration, e.g.: 1h), at least ten minutes and a multiple of ten minutes, one hour by default',
      placeholder: 'interval',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { since, until, interval, org, format } = options;
    const { ownerId, materiaTsId } = await resolveMateriaTs(materiaTsIdOrName, org);

    const stats = await getMateriaTsStats({
      ownerId,
      materiaTsId,
      since: since?.toISOString(),
      until: until?.toISOString(),
      interval,
    }).then(sendToApi);

    if (format === 'json') {
      Logger.printJson(stats);
      return;
    }

    const rows = [
      summaryRow(
        'Series',
        stats.points.map((point) => point.series),
      ),
      summaryRow(
        'Bytes stored',
        stats.points.map((point) => point.storageBytes),
        formatBytes,
      ),
      summaryRow(
        'Bytes read',
        stats.points.map((point) => point.fetchedBytes),
        formatBytes,
      ),
      summaryRow(
        'Points written',
        stats.points.map((point) => point.writtenPoints),
      ),
    ];
    Logger.println(
      `${stats.points.length} steps of ${styleText('yellow', stats.interval)}, from ${formatDate(stats.since)} to ${formatDate(stats.until)} (UTC)`,
    );
    Logger.println(formatBorderedTable([['', 'MIN', 'MAX', 'MEAN', 'LAST'], ...rows]));
  },
});

/**
 * @param {string} label
 * @param {Array<number|null>} values One per step, null for a step without measurement
 * @param {(value: number) => string} [format]
 * @returns {Array<string>} The label, then the minimum, maximum, mean and last value of the measured steps
 */
function summaryRow(label, values, format = String) {
  const measured = values.filter((value) => value != null);
  if (measured.length === 0) {
    return [label, ...Array(4).fill(styleText('grey', '-'))];
  }
  const mean = measured.reduce((sum, value) => sum + value, 0) / measured.length;
  return [
    label,
    ...[Math.min(...measured), Math.max(...measured), Math.round(mean), measured.at(-1)].map((value) =>
      styleText('yellow', format(value)),
    ),
  ];
}

/**
 * @param {number} bytes
 * @returns {string} The size in binary units, such as 1.5 MiB
 */
function formatBytes(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${BYTE_UNITS[unit]}`;
}
