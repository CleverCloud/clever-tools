import { defineCommand } from '../../lib/define-command.js';
import { esListVersions, formatEsVersion } from '../../lib/elasticsearch.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption } from '../global.options.js';

export const esVersionsCommand = defineCommand({
  description: 'List the versions available for Elasticsearch clusters',
  since: null,
  options: {
    format: humanJsonOutputFormatOption,
  },
  args: [],
  async handler(options) {
    const { format } = options;

    const versions = await esListVersions();

    switch (format) {
      case 'json':
        Logger.printJson(versions);
        break;
      case 'human':
      default:
        for (const version of versions) {
          Logger.println(formatEsVersion(version));
        }
        break;
    }
  },
});
