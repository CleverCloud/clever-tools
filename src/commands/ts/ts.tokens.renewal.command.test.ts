import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS } from '../../../test/fixtures/materia-ts.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const MATERIA_TS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}`;

describe('clever ts tokens renewal', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('should print the renewal period, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 200, MATERIA_TS);

      const result = await runClever(['ts', 'tokens', 'renewal', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: 'The managed tokens of my-ts-addon are renewed P1D before they expire',
      });
    });

    it('should print the renewal period, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 200, MATERIA_TS);

      const result = await runClever(['ts', 'tokens', 'renewal', ADDON_MATERIA_TS.name, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: { tokenRenewalPeriod: 'P1D' } });
    });
  });

  describe('HTTP errors', () => {
    it('with an add-on that does not exist anymore, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 404, {
        code: 'clever.core.not-found',
        context: { kind: 'addon', name: ADDON_MATERIA_TS.realId },
        error: `The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
        requestId: '00000000000000000000000000000000-0000000000000000',
      });

      const result = await runClever(['ts', 'tokens', 'renewal', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
      });
    });
  });
});

describe('clever ts tokens renewal set', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with a duration, should send it as an ISO 8601 duration and print the new period, in human format');
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with an ISO 8601 duration, should send it upper case and print the new period, in json format');
  });

  describe('HTTP errors', () => {
    // blocked: the fake API (doublure 0.1.0) only reads application/json bodies, and answers 415 to the JSON Patch
    // (application/json-patch+json) the command sends
    it.todo('with a period out of the accepted bounds, should print the API error');
  });

  describe('CLI errors', () => {
    it('with something else than a duration, should exit with code 1 and send nothing', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'tokens', 'renewal', 'set', ADDON_MATERIA_TS.name, 'soon']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError:
          'period: Invalid duration: "soon", expect (IS0 8601 duration / a "1h, 1m, 30s" like duration / a positive number in seconds)',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });
});
