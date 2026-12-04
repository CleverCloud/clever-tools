import { z } from 'zod';
import { defineArgument } from '../../lib/define-argument.js';
import { elasticsearchClusterIdOrName } from '../../parsers.js';

export const esClusterIdOrNameArg = defineArgument({
  schema: z.string().transform(elasticsearchClusterIdOrName),
  description: 'Elasticsearch cluster ID or name',
  placeholder: 'cluster-id|cluster-name',
});
