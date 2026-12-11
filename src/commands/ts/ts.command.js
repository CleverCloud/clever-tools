import { getAllEnvVars } from '@clevercloud/client/esm/api/v2/addon.js';
import { z } from 'zod';
import { getMateriaTs } from '../../clever-client/materia-ts.js';
import { formatBorderedTable } from '../../format-table.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { listMateriaTs, resolveMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApi } from '../../models/send-to-api.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';

export const tsCommand = defineCommand({
  description: 'List the Materia TS add-ons, show one, and manage their quotas and tokens',
  since: null,
  isExperimental: true,
  featureFlag: 'ts',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [
    defineArgument({
      schema: z.string().optional(),
      description: 'Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on to show, every one when omitted',
      placeholder: 'ts-id|addon-id|addon-name',
    }),
  ],
  async handler(options, materiaTsIdOrName) {
    const { org, format } = options;

    if (materiaTsIdOrName) {
      await showMateriaTs(materiaTsIdOrName, org, format);
    } else {
      await listAllMateriaTs(org, format);
    }
  },
});

/**
 * @param {{ orga_id?: string, orga_name?: string }} org
 * @param {'human'|'json'} format
 */
async function listAllMateriaTs(org, format) {
  const addons = await listMateriaTs(org);

  if (format === 'json') {
    Logger.printJson(addons);
  } else if (addons.length === 0) {
    Logger.println(
      `🔎 No Materia TS add-on found, create one with ${styleText('blue', 'clever addon create ts <addon-name>')} command`,
    );
  } else {
    const rows = addons.map(({ ownerId, materiaTsId, name }) => [
      ownerId,
      materiaTsId,
      styleText(['bold', 'green'], name),
    ]);
    Logger.println(formatBorderedTable([['OWNER ID', 'MATERIA TS ID', 'NAME'], ...rows]));
  }
}

/**
 * @param {string} materiaTsIdOrName
 * @param {{ orga_id?: string, orga_name?: string }} org
 * @param {'human'|'json'} format
 */
async function showMateriaTs(materiaTsIdOrName, org, format) {
  const { ownerId, addonId, materiaTsId, name } = await resolveMateriaTs(materiaTsIdOrName, org);

  const [addon, envVars] = await Promise.all([
    getMateriaTs({ ownerId, materiaTsId }).then(sendToApi),
    getAllEnvVars({ id: ownerId, addonId }).then(sendToApi),
  ]);
  // Only the endpoint: the other variables hold the tokens
  const endpoint = envVars.find((envVar) => envVar.name === 'TS_URL')?.value ?? null;

  if (format === 'json') {
    Logger.printJson({ name, addonId, ...addon, endpoint });
    return;
  }

  const rows = [
    ['Name', styleText(['bold', 'green'], name)],
    ['Add-on ID', addonId],
    ['Materia TS ID', materiaTsId],
    ['Owner ID', ownerId],
    ['Plan', addon.plan],
    ['Endpoint', endpoint ?? styleText('grey', 'unknown')],
    ['Warp 10 version', addon.warp10Cluster?.version ?? styleText('grey', 'unknown')],
    ['Location', addon.warp10Cluster?.location ?? styleText('grey', 'unknown')],
    ['Active series per month', styleText('yellow', String(addon.maxActiveSeries))],
    ['Points per day', styleText('yellow', String(addon.maxPointsPerDay))],
    ['Token renewal period', addon.tokenRenewalPeriod],
  ];
  Logger.println(formatBorderedTable([['FIELD', 'VALUE'], ...rows]));
}
