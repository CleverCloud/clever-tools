import { addOauthHeader } from '@clevercloud/client/esm/oauth.js';
import { spawn } from 'node:child_process';
import { z } from 'zod';
import { config } from '../../config/config.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';

function getTokens() {
  return {
    OAUTH_CONSUMER_KEY: config.get('OAUTH_CONSUMER_KEY'),
    OAUTH_CONSUMER_SECRET: config.get('OAUTH_CONSUMER_SECRET'),
    API_OAUTH_TOKEN: config.activeProfile?.token,
    API_OAUTH_TOKEN_SECRET: config.activeProfile?.secret,
  };
}

const EXAMPLES = [
  `clever curl ${config.get('API_HOST')}/v2/self`,
  `clever curl ${config.get('API_HOST')}/v2/summary`,
  `clever curl ${config.get('API_HOST')}/v4/products/zones`,
  `clever curl ${config.get('API_HOST')}/v2/organisations/<ORGANISATION_ID>/applications | jq '.[].id'`,
  `clever curl ${config.get('API_HOST')}/v4/billing/organisations/<ORGANISATION_ID>/<INVOICE_NUMBER>.pdf > invoice.pdf`,
  '',
  '# API documentation',
  `# ${config.get('API_DOC_URL')}/v2/`,
  `# ${config.get('API_DOC_URL')}/v4/`,
];

const HELP_OPTIONS = ['--help', '-h', '-?'];

/**
 * Tell whether `clever curl` is called for its own help: without any argument, with a help option first, or with one
 * anywhere when there is no URL of the API. Otherwise, a help option is for curl.
 * @param {Array<string>} curlArgs
 * @returns {boolean}
 */
export function isCurlHelp(curlArgs) {
  const asksHelp = curlArgs.some((arg) => HELP_OPTIONS.includes(arg));
  return curlArgs.length === 0 || HELP_OPTIONS.includes(curlArgs[0]) || (asksHelp && findApiUrl(curlArgs) == null);
}

/**
 * @param {Array<string>} curlArgs
 * @returns {string | undefined}
 */
function findApiUrl(curlArgs) {
  return curlArgs.find((arg) => arg.startsWith(config.get('API_HOST')));
}

/**
 * @param {Array<string>} args - Arguments of `clever curl`
 */
export async function curl(args) {
  const curlArgs = [...args];
  const curlUrl = findApiUrl(curlArgs);

  // We only allow request to the respective API_HOST
  if (curlUrl == null) {
    Logger.error('"clever curl" command must be used with ' + styleText('blue', config.get('API_HOST')));
    process.exit(1);
  }

  const lastCurlArg = curlArgs.at(-1);
  const lastCurlArgIsNotHelp = lastCurlArg !== '--help' && lastCurlArg !== '-h';

  // Add OAuth header, only if last cURL arg is not help
  // We do this because cURL's help arg expect a category
  if (lastCurlArgIsNotHelp) {
    const tokens = getTokens();
    const oauthHeader = await Promise.resolve({})
      .then(addOauthHeader(tokens))
      .then((request) => request.headers.authorization);

    curlArgs.push('-H', `authorization: ${oauthHeader}`);
  }

  spawn('curl', curlArgs, { stdio: 'inherit' });
}

export const curlCommand = defineCommand({
  description: "Query Clever Cloud's API using Clever Tools credentials",
  since: '2.10.0',
  examples: EXAMPLES,
  args: [
    defineArgument({
      schema: z.string(),
      description: "URL of Clever Cloud's API to query",
      placeholder: 'url',
    }),
    defineArgument({
      schema: z.string().optional(),
      description: 'Any options of curl, before or after the URL (e.g. -X POST, see curl --help)',
      placeholder: 'curl-options',
    }),
  ],
});
