import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever ts quota set', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with --max-active-series, should replace this quota only and print the change, in human format');
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with both quotas, should replace them and print the new values, in json format');
  });

  describe('CLI errors', () => {
    it('without any quota, should name the options and send nothing', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'quota', 'set', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Give at least one quota to change: --max-active-series or --max-points-per-day',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a quota of 0, should exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'quota', 'set', ADDON_MATERIA_TS.name, '--max-active-series', '0']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'max-active-series: Too small: expected number to be >0',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('HTTP errors', () => {
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with a quota out of the accepted limits, should print the API error');
  });
});
