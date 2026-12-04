import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ES_PLAN_L, ES_PLAN_M, ES_PLAN_XL } from '../../../test/fixtures/elasticsearch.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever es plans', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with three plans, should list them in a table with memory and disk in GiB, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/plans', 200, [ES_PLAN_M, ES_PLAN_L, ES_PLAN_XL]);

      const result = await runClever(['es', 'plans']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌──────┬─────┬────────┬─────────┐
          │ NAME │ CPU │ MEMORY │ DISK    │
          ├──────┼─────┼────────┼─────────┤
          │ M    │ 2   │ 4 GiB  │ 120 GiB │
          │ L    │ 4   │ 8 GiB  │ 240 GiB │
          │ XL   │ 6   │ 16 GiB │ 450 GiB │
          └──────┴─────┴────────┴─────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v4/elasticsearch/plans' }]);
    });

    it('with three plans, should print the raw API response in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/plans', 200, [ES_PLAN_M, ES_PLAN_L, ES_PLAN_XL]);

      const result = await runClever(['es', 'plans', '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [ES_PLAN_M, ES_PLAN_L, ES_PLAN_XL] });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v4/elasticsearch/plans' }]);
    });
  });

  describe('HTTP errors', () => {
    it('with the API answering 500, should print the error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v4/elasticsearch/plans', 500, {
        code: 'clever.core.internal-server-error',
        error: 'Internal server error',
      });

      const result = await runClever(['es', 'plans']);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /./ });
    });
  });
});
