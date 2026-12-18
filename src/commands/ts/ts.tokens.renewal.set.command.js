import { z } from 'zod';
import { updateMateriaTs } from '../../clever-client/materia-ts.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { isoDuration } from '../../parsers.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsTokensRenewalSetCommand = defineCommand({
  description: 'Change how long before they expire the platform renews the managed tokens of a Materia TS add-on',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [
    materiaTsIdOrNameArg,
    defineArgument({
      schema: z.string().transform(isoDuration),
      description: 'ISO 8601 duration or duration, such as P1D, PT36H or 2d, within the bounds the platform accepts',
      placeholder: 'period',
    }),
  ],
  async handler(options, materiaTsIdOrName, period) {
    const { org, format } = options;
    const { ownerId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);

    const updated = await updateMateriaTs({ ownerId, materiaTsId }, [
      { op: 'replace', path: '/tokenRenewalPeriod', value: period },
    ]).then(sendToApi);

    if (format === 'json') {
      Logger.printJson({ tokenRenewalPeriod: updated.tokenRenewalPeriod });
    } else {
      Logger.printSuccess(
        `The managed tokens of ${styleText('green', name)} are now renewed ${styleText('yellow', updated.tokenRenewalPeriod)} before they expire`,
      );
    }
  },
});
