import { getAllEnvVars } from '@clevercloud/client/esm/api/v2/addon.js';
import { getMateriaTs } from '../../clever-client/materia-ts.js';
import { formatBorderedTable } from '../../format-table.js';
import { defineCommand } from '../../lib/define-command.js';
import { resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { materiaTsIdOrNameArg } from './ts.args.js';

export const tsGetCommand = defineCommand({
  description: 'Get information about a Materia TS add-on: its endpoint, Warp 10 version, quotas and token renewal',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [materiaTsIdOrNameArg],
  async handler(options, materiaTsIdOrName) {
    const { org: orgIdOrName, format } = options;
    const { ownerId, addonId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, orgIdOrName);

    const [addon, envVars] = await Promise.all([
      getMateriaTs({ ownerId, materiaTsId }).then(sendToApi),
      getAllEnvVars({ id: ownerId, addonId }).then(sendToApi),
    ]);
    // Only the endpoint: the other variables hold the tokens
    const endpoint = envVars.find((envVar) => envVar.name === 'TS_URL')?.value ?? null;

    switch (format) {
      case 'json': {
        // Named as everywhere else in the CLI, not `resourceId` as the API does
        const { resourceId, ...fields } = addon;
        Logger.printJson({ name, materiaTsId: resourceId, ...fields, endpoint });
        break;
      }
      case 'human':
      default:
        Logger.println(
          formatBorderedTable([
            ['FIELD', 'VALUE'],
            ['Name', styleText(['bold', 'green'], name)],
            ['ID', materiaTsId],
            ['Owner ID', ownerId],
            ['Plan', addon.plan],
            ['Endpoint', endpoint ?? styleText('grey', 'unknown')],
            ['Warp 10 version', addon.warp10Cluster.version ?? styleText('grey', 'unknown')],
            ['Location', addon.warp10Cluster.location ?? styleText('grey', 'unknown')],
            ['Active series per month', styleText('yellow', String(addon.maxActiveSeries))],
            ['Points per day', styleText('yellow', String(addon.maxPointsPerDay))],
            ['Token renewal period', addon.tokenRenewalPeriod],
          ]),
        );
        break;
    }
  },
});
