import { z } from 'zod';
import { revokeMateriaTsToken } from '../../clever-client/materia-ts.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { ask, assertInteractiveTerminal } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsTokensRevokeCommand = defineCommand({
  description: 'Revoke a token of a Materia TS add-on',
  since: null,
  options: {
    org: orgaIdOrNameOption,
    yes: skipConfirmationOption,
  },
  args: [
    materiaTsIdOrNameArg,
    defineArgument({
      schema: z.string().regex(/^tsToken_/, 'Expected a token ID, tsToken_…'),
      description: 'Token ID, as clever ts tokens lists it',
      placeholder: 'token-id',
    }),
  ],
  async handler(options, materiaTsIdOrName, tokenId) {
    const { org, yes } = options;
    const { ownerId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);

    if (!yes) {
      assertInteractiveTerminal('Use --yes to skip the confirmation.');
      const proceed = await ask(
        `Are you sure you want to revoke the token ${styleText('blue', tokenId)} of ${styleText('blue', name)}? It stops working at once`,
        false,
      );
      if (!proceed) {
        Logger.println('Token revocation cancelled');
        return;
      }
    }

    await revokeMateriaTsToken({ ownerId, materiaTsId, tokenId }).then(sendToApi);
    Logger.printSuccess(`Token ${styleText('green', tokenId)} successfully revoked`);
  },
});
