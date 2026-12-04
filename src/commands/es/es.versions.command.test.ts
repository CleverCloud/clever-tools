import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ES_VERSION_8_19_25, ES_VERSION_9_4_9, ES_VERSION_9_5_6 } from '../../../test/fixtures/elasticsearch.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever es versions', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with three versions, should list one version per line in the API order, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/versions', 200, [
        ES_VERSION_9_5_6,
        ES_VERSION_9_4_9,
        ES_VERSION_8_19_25,
      ]);

      const result = await runClever(['es', 'versions']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          9.5.6
          9.4.9
          8.19.25
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v4/elasticsearch/versions' }]);
    });

    it('with three versions, should print the raw API response in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/versions', 200, [
        ES_VERSION_9_5_6,
        ES_VERSION_9_4_9,
        ES_VERSION_8_19_25,
      ]);

      const result = await runClever(['es', 'versions', '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [ES_VERSION_9_5_6, ES_VERSION_9_4_9, ES_VERSION_8_19_25] });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v4/elasticsearch/versions' }]);
    });
  });

  describe('HTTP errors', () => {
    it('with the API answering 500, should print the error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/versions', 500, {
        code: 'clever.core.internal-server-error',
        error: 'Internal server error',
      });

      const result = await runClever(['es', 'versions']);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /./ });
    });
  });
});
