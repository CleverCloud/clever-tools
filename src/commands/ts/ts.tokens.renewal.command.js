import { getMateriaTs } from '../../clever-client/materia-ts.js';
import { defineCommand } from '../../lib/define-command.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsTokensRenewalCommand = defineCommand({
  description: 'Show how long before they expire the platform renews the managed tokens of a Materia TS add-on',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { org, format } = options;
    const { ownerId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);

    const addon = await getMateriaTs({ ownerId, materiaTsId }).then(sendToApi);

    if (format === 'json') {
      Logger.printJson({ tokenRenewalPeriod: addon.tokenRenewalPeriod });
    } else {
      Logger.println(
        `The managed tokens of ${styleText('green', name)} are renewed ${styleText('yellow', addon.tokenRenewalPeriod)} before they expire`,
      );
    }
  },
});
