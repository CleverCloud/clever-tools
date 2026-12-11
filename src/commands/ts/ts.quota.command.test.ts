import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS_QUOTA_BOUNDS, MATERIA_TS_USAGE } from '../../../test/fixtures/materia-ts.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const USAGE_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}/usage`;

describe('clever ts quota', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('should show the quotas, their use and the limits accepted, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', USAGE_PATH, 200, MATERIA_TS_USAGE);
      await apiMock.respond('GET', '/materiats/quotas', 200, MATERIA_TS_QUOTA_BOUNDS);

      const result = await runClever(['ts', 'quota', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────────────────────┬───────┬──────┬──────────────────┬─────────────────┐
          │ QUOTA                   │ LIMIT │ USED │ MEASURED AT      │ ACCEPTED LIMITS │
          ├─────────────────────────┼───────┼──────┼──────────────────┼─────────────────┤
          │ Active series per month │ 10000 │ 25   │ 2026-01-01 00:20 │ 100 to 1000000  │
          │ Points per day          │ 86400 │ 0    │ 2026-01-01 00:20 │ 1 to 50000000   │
          └─────────────────────────┴───────┴──────┴──────────────────┴─────────────────┘
        `,
      });
    });

    it('should show the quotas, their use and the limits accepted, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', USAGE_PATH, 200, MATERIA_TS_USAGE);
      await apiMock.respond('GET', '/materiats/quotas', 200, MATERIA_TS_QUOTA_BOUNDS);

      const result = await runClever(['ts', 'quota', ADDON_MATERIA_TS.name, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: {
          activeSeries: {
            used: 25,
            limit: 10000,
            measuredAt: '2026-01-01T00:20:00Z',
            minLimit: 100,
            maxLimit: 1000000,
          },
          pointsPerDay: { used: 0, limit: 86400, measuredAt: '2026-01-01T00:20:00Z', minLimit: 1, maxLimit: 50000000 },
        },
      });
    });

    it('with no measure yet, should print the use as unknown, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', USAGE_PATH, 200, {
        activeSeries: { used: null, limit: 10000, measuredAt: null },
        pointsPerDay: { used: null, limit: 86400, measuredAt: null },
      });
      await apiMock.respond('GET', '/materiats/quotas', 200, MATERIA_TS_QUOTA_BOUNDS);

      const result = await runClever(['ts', 'quota', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────────────────────┬───────┬─────────┬─────────────┬─────────────────┐
          │ QUOTA                   │ LIMIT │ USED    │ MEASURED AT │ ACCEPTED LIMITS │
          ├─────────────────────────┼───────┼─────────┼─────────────┼─────────────────┤
          │ Active series per month │ 10000 │ unknown │ -           │ 100 to 1000000  │
          │ Points per day          │ 86400 │ unknown │ -           │ 1 to 50000000   │
          └─────────────────────────┴───────┴─────────┴─────────────┴─────────────────┘
        `,
      });
    });
  });

  describe('HTTP errors', () => {
    it('with the usage of an add-on that does not exist anymore, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', USAGE_PATH, 404, {
        code: 'clever.core.not-found',
        context: { kind: 'addon', name: ADDON_MATERIA_TS.realId },
        error: `The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
        requestId: '00000000000000000000000000000000-0000000000000000',
      });
      await apiMock.respond('GET', '/materiats/quotas', 200, MATERIA_TS_QUOTA_BOUNDS);

      const result = await runClever(['ts', 'quota', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
      });
    });
  });
});
