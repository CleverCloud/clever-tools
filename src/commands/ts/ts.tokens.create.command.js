import { z } from 'zod';
import { createMateriaTsToken } from '../../clever-client/materia-ts.js';
import { formatDate } from '../../lib/date-utils.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { futureDateOrDuration } from '../../parsers.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption, repeatableTagsSchema } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsTokensCreateCommand = defineCommand({
  description: 'Create a token on a Materia TS add-on, and print its value',
  since: '5.8.0',
  options: {
    kind: defineOption({
      name: 'kind',
      schema: z.enum(['read', 'write']).transform((kind) => /** @type {'READ'|'WRITE'} */ (kind.toUpperCase())),
      description: 'Whether the token reads or writes the series of the add-on',
      placeholder: 'kind',
    }),
    name: defineOption({
      name: 'name',
      schema: z.string().min(1).max(64).optional(),
      description: 'Name to tell the token apart, 1 to 64 characters',
      placeholder: 'name',
    }),
    description: defineOption({
      name: 'description',
      schema: z.string().min(1).max(256).optional(),
      description: 'What the token is for, 1 to 256 characters, which cannot be changed later',
      placeholder: 'description',
    }),
    expiration: defineOption({
      name: 'expiration',
      schema: z.string().transform(futureDateOrDuration).optional(),
      description: 'Date or duration until the token expires (e.g.: 1h, 4d, 2w, 6M), one month when omitted',
      aliases: ['e'],
      placeholder: 'expiration',
    }),
    tags: defineOption({
      name: 'tag',
      schema: repeatableTagsSchema,
      description: 'Tag to sort the token by. Multiple --tag can be passed',
      placeholder: 'tag',
    }),
    labels: defineOption({
      name: 'label',
      schema: z
        .union([z.string(), z.array(z.string())])
        .transform((value) => labelFilters([value].flat()))
        .optional(),
      description:
        'Label filter, as name=value, fixed for the token life: a read token only reads the series carrying it, a write token sets it on every series it writes. Multiple --label can be passed',
      placeholder: 'name=value',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { kind, name, description, expiration, tags, labels, org, format } = options;
    const { ownerId, materiaTsId } = await resolveMateriaTs(materiaTsIdOrName, org);

    const token = await createMateriaTsToken(
      { ownerId, materiaTsId },
      {
        kind,
        name,
        description,
        expiresAt: expiration?.toISOString(),
        tags: tags ?? [],
        labels,
      },
    ).then(sendToApi);

    if (format === 'json') {
      Logger.printJson(token);
      return;
    }

    Logger.printSuccess(`${token.kind} token successfully created! Store it securely.`);
    Logger.println('');
    Logger.println(`  - Token ID   : ${styleText('grey', token.id)}`);
    Logger.println(`  - Token      : ${styleText('grey', token.token)}`);
    Logger.println(`  - Expiration : ${styleText('grey', formatDate(token.expiresAt))}`);
  },
});

/**
 * @param {string[]} filters name=value pairs
 * @returns {Record<string, string>}
 */
function labelFilters(filters) {
  /** @type {Record<string, string>} */
  const labels = {};
  for (const filter of filters) {
    const separator = filter.indexOf('=');
    if (separator <= 0) {
      throw new Error(`Invalid label ${filter}, expected name=value`);
    }
    const name = filter.slice(0, separator);
    // Fixed for the token life: keeping one value silently would give another access than asked
    if (Object.hasOwn(labels, name)) {
      throw new Error(`Label ${name} is given twice, a token takes one value per label`);
    }
    labels[name] = filter.slice(separator + 1);
  }
  return labels;
}
