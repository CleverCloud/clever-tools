import { formatBorderedTable } from '../../format-table.js';
import { defineCommand } from '../../lib/define-command.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { listMateriaTs } from '../../lib/materia-ts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { getOwnerIdFromOrgIdOrName } from '../../models/ids-resolver.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';

export const tsListCommand = defineCommand({
  description: 'List the Materia TS add-ons',
  since: '5.8.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [],
  async handler(options) {
    const { org: orgIdOrName, format } = options;

    const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
    const addons = await listMateriaTs(ownerId);

    switch (format) {
      case 'json':
        Logger.printJson(addons);
        break;
      case 'human':
      default:
        if (addons.length === 0) {
          Logger.println(
            `🔎 No Materia TS add-on found, create one with ${styleText('blue', `clever addon create ts <addon-name>${formatOrgOption(orgIdOrName)}`)}`,
          );
          return;
        }
        Logger.println(
          formatBorderedTable([
            ['ID', 'NAME'],
            ...addons.map(({ materiaTsId, name }) => [materiaTsId, styleText(['bold', 'green'], name)]),
          ]),
        );
        break;
    }
  },
});
