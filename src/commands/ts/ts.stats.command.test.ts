import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const STATS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}/stats`;
const STATS = {
  since: '2026-01-01T00:00:00Z',
  until: '2026-01-01T03:00:00Z',
  interval: 'PT1H',
  points: [
    { at: '2026-01-01T00:00:00Z', series: 20, storageBytes: 1024, fetchedBytes: 0, writtenPoints: 100 },
    { at: '2026-01-01T01:00:00Z', series: null, storageBytes: null, fetchedBytes: null, writtenPoints: null },
    { at: '2026-01-01T02:00:00Z', series: 26, storageBytes: 3145728, fetchedBytes: 512, writtenPoints: 300 },
  ],
};

describe('clever ts stats', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a step not measured, should sum the measured ones up, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', STATS_PATH, 200, STATS);

      const result = await runClever(['ts', 'stats', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          3 steps of PT1H, from 2026-01-01 00:00 to 2026-01-01 03:00 (UTC)
          ┌────────────────┬─────────┬─────────┬─────────┬─────────┐
          │                │ MIN     │ MAX     │ MEAN    │ LAST    │
          ├────────────────┼─────────┼─────────┼─────────┼─────────┤
          │ Series         │ 20      │ 26      │ 23      │ 26      │
          │ Bytes stored   │ 1.0 KiB │ 3.0 MiB │ 1.5 MiB │ 3.0 MiB │
          │ Bytes read     │ 0 B     │ 512 B   │ 256 B   │ 512 B   │
          │ Points written │ 100     │ 300     │ 200     │ 300     │
          └────────────────┴─────────┴─────────┴─────────┴─────────┘
        `,
      });
    });

    it('with a window and an interval, should send them, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', STATS_PATH, 200, STATS);

      const result = await runClever([
        'ts',
        'stats',
        ADDON_MATERIA_TS.name,
        '--since',
        '2026-01-01T00:00:00Z',
        '--until',
        '2026-01-01T03:00:00Z',
        '--interval',
        '1h',
        '--format',
        'json',
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutJson: STATS });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'GET', path: STATS_PATH }), [
        {
          method: 'GET',
          path: STATS_PATH,
          query: { since: '2026-01-01T00:00:00.000Z', until: '2026-01-01T03:00:00.000Z', interval: 'PT3600S' },
        },
      ]);
    });
  });

  describe('HTTP errors', () => {
    it('with an interval refused by the API, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', STATS_PATH, 400, {
        code: 'clever.materiats.stats.invalid-parameter',
        context: { parameter: 'interval' },
        error: "The parameter 'interval' is invalid: it must be at least ten minutes, and a multiple of ten minutes.",
        requestId: '00000000000000000000000000000000-0000000000000000',
      });

      const result = await runClever(['ts', 'stats', ADDON_MATERIA_TS.name, '--interval', '7m']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          "[ERROR] The parameter 'interval' is invalid: it must be at least ten minutes, and a multiple of ten minutes.",
      });
    });
  });
});
