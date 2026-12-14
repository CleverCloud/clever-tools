import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';
import type { CommandHelp } from '../../lib/command-help.types.d.ts';

/** Text help, whose examples hold the API host */
function getHelpText(apiHost: string): string {
  return `
    Query Clever Cloud's API using Clever Tools credentials

    USAGE
      clever curl <url> [<curl-options>]

    ARGUMENTS
      url             URL of Clever Cloud's API to query
      curl-options    Any options of curl, before or after the URL (e.g. -X POST, see curl --help) (optional)

    EXAMPLES
      clever curl ${apiHost}/v2/self
      clever curl ${apiHost}/v2/summary
      clever curl ${apiHost}/v4/products/zones
      clever curl ${apiHost}/v2/organisations/<ORGANISATION_ID>/applications | jq '.[].id'
      clever curl ${apiHost}/v4/billing/organisations/<ORGANISATION_ID>/<INVOICE_NUMBER>.pdf > invoice.pdf
      
      # API documentation
      # https://www.clever.cloud/developers/api/v2/
      # https://www.clever.cloud/developers/api/v4/
  `;
}
/** JSON help, whose examples hold the API host */
function getHelpJson(apiHost: string): CommandHelp {
  return {
    command: 'clever curl',
    description: "Query Clever Cloud's API using Clever Tools credentials",
    status: 'stable',
    usage: 'clever curl <url> [<curl-options>]',
    runnable: true,
    examples: [
      `clever curl ${apiHost}/v2/self`,
      `clever curl ${apiHost}/v2/summary`,
      `clever curl ${apiHost}/v4/products/zones`,
      `clever curl ${apiHost}/v2/organisations/<ORGANISATION_ID>/applications | jq '.[].id'`,
      `clever curl ${apiHost}/v4/billing/organisations/<ORGANISATION_ID>/<INVOICE_NUMBER>.pdf > invoice.pdf`,
      '# API documentation',
      '# https://www.clever.cloud/developers/api/v2/',
      '# https://www.clever.cloud/developers/api/v4/',
    ],
    commands: [],
    arguments: [
      {
        name: 'url',
        description: "URL of Clever Cloud's API to query",
        type: 'string',
        required: true,
        default: null,
        values: null,
      },
      {
        name: 'curl-options',
        description: 'Any options of curl, before or after the URL (e.g. -X POST, see curl --help)',
        type: 'string',
        required: false,
        default: null,
        values: null,
      },
    ],
    options: [],
  };
}

describe('clever curl', () => {
  const { apiMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with no argument, should print the help', async () => {
      const result = await runClever(['curl']);

      assertCleverResult(result, { exitCode: 0, stdoutText: getHelpText(apiMock.getBaseUrl()) });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a help option before a URL of the API, should print the help without calling the API', async () => {
      const result = await runClever(['curl', '-h', `${apiMock.getBaseUrl()}/v2/self`]);

      assertCleverResult(result, { exitCode: 0, stdoutText: getHelpText(apiMock.getBaseUrl()) });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a help option after other options and no URL of the API, should print the help', async () => {
      const result = await runClever(['curl', '-X', 'POST', '-?']);

      assertCleverResult(result, { exitCode: 0, stdoutText: getHelpText(apiMock.getBaseUrl()) });
      assertApiCalls(await apiMock.getCalls(), []);
    });
    it('with --format json before a help option, should print the help as JSON', async () => {
      const result = await runClever(['curl', '--format', 'json', '--help']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: getHelpJson(apiMock.getBaseUrl()) });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a help option after a URL of the API, should print the help of curl', async () => {
      const result = await runClever(['curl', `${apiMock.getBaseUrl()}/v2/self`, '--help']);

      assertCleverResult(result, { exitCode: 0, stdoutMatch: /^Usage: curl / });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('CLI errors', () => {
    it('with a URL of another host, should print an error', async () => {
      const result = await runClever(['curl', 'https://example.com']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] "clever curl" command must be used with ${apiMock.getBaseUrl()}`,
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });
});
