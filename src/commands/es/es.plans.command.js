import { defineCommand } from '../../lib/define-command.js';
import { esListPlans, formatEsPlans } from '../../lib/elasticsearch.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption } from '../global.options.js';

export const esPlansCommand = defineCommand({
  description: 'List the plans available for Elasticsearch clusters (the size of each node)',
  since: null,
  options: {
    format: humanJsonOutputFormatOption,
  },
  args: [],
  async handler(options) {
    const { format } = options;

    const plans = await esListPlans();

    switch (format) {
      case 'json':
        Logger.printJson(plans);
        break;
      case 'human':
      default:
        Logger.println(formatEsPlans(plans));
        break;
    }
  },
});
