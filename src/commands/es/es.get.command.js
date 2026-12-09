import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { esGetCredentials, esResolveCluster, formatEsCluster } from '../../lib/elasticsearch.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { esClusterIdOrNameArg } from './es.args.js';

export const esGetCommand = defineCommand({
  description: 'Get information about an Elasticsearch cluster',
  since: '5.6.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
    withCredentials: defineOption({
      name: 'with-credentials',
      schema: z.boolean().default(false),
      description: 'Include the password of the cluster user in the output (requires the Admin role)',
    }),
  },
  args: [esClusterIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName, format, withCredentials } = options;

    const { ownerId, cluster } = await esResolveCluster(orgIdOrName, clusterIdOrName);
    const credentials = withCredentials ? await esGetCredentials(ownerId, cluster.id) : null;

    switch (format) {
      case 'json':
        Logger.printJson({ ...cluster, ...(credentials != null && { password: credentials.password }) });
        break;
      case 'human':
      default:
        Logger.println(formatEsCluster(cluster, credentials?.password));
        break;
    }
  },
});
