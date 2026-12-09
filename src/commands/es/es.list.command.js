import { defineCommand } from '../../lib/define-command.js';
import { esListClusters, formatEsClusters } from '../../lib/elasticsearch.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { getOwnerIdFromOrgIdOrName } from '../../models/ids-resolver.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';

export const esListCommand = defineCommand({
  description: 'List Elasticsearch clusters',
  since: '5.6.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [],
  async handler(options) {
    const { org: orgIdOrName, format } = options;

    const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
    const clusters = await esListClusters(ownerId);

    switch (format) {
      case 'json':
        Logger.printJson(clusters);
        break;
      case 'human':
      default:
        if (clusters.length === 0) {
          Logger.println(`🔎 No cluster found, create one with ${styleText('blue', 'clever es create')}`);
          return;
        }
        Logger.println(formatEsClusters(clusters));
        break;
    }
  },
});
