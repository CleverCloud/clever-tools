import { z } from 'zod';
import { listMateriaTsTokens } from '../../clever-client/materia-ts.js';
import { formatBorderedTable } from '../../format-table.js';
import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

const STATUS_COLORS = { ACTIVE: 'green', EXPIRED: 'yellow', REVOKED: 'red' };

export const tsTokensCommand = defineCommand({
  description: 'List the tokens of a Materia TS add-on, their values only with --format json',
  since: '5.8.0',
  options: {
    includeExpired: defineOption({
      name: 'include-expired',
      schema: z.boolean().default(false),
      description: 'List the expired tokens too',
    }),
    includeRevoked: defineOption({
      name: 'include-revoked',
      schema: z.boolean().default(false),
      description: 'List the revoked tokens too',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { includeExpired, includeRevoked, org, format } = options;
    const { ownerId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);

    const tokens =
      (await listMateriaTsTokens({ ownerId, materiaTsId, includeExpired, includeRevoked }).then(sendToApi)) ?? [];

    if (format === 'json') {
      Logger.printJson(tokens);
    } else if (tokens.length === 0) {
      Logger.println(
        `🔎 No token found on ${name}, create one with ${styleText('blue', `clever ts tokens create ${materiaTsId} --kind <kind>`)}`,
      );
    } else {
      // The token values stay out of the table: only --format json prints them
      const rows = tokens.map((token) => [
        token.id,
        token.kind,
        token.name != null
          ? styleText(['bold', 'green'], token.name)
          : token.managed
            ? styleText('grey', 'managed')
            : '',
        STATUS_COLORS[token.status] != null ? styleText(STATUS_COLORS[token.status], token.status) : token.status,
        Object.entries(token.labels)
          .map(([label, value]) => `${label}=${value}`)
          .join(', '),
        token.tags.join(', '),
        token.createdAt != null ? formatDate(token.createdAt) : '',
        token.expiresAt != null ? formatDate(token.expiresAt) : '',
      ]);
      Logger.println(
        formatBorderedTable([['ID', 'KIND', 'NAME', 'STATUS', 'LABELS', 'TAGS', 'CREATION', 'EXPIRATION'], ...rows]),
      );
    }
  },
});
