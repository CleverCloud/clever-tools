import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS_TOKEN_GRAFANA, MATERIA_TS_TOKEN_MANAGED_WRITE } from '../../../test/fixtures/materia-ts.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const TOKENS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}/tokens`;

describe('clever ts tokens', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('should list the tokens without their values, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', TOKENS_PATH, 200, [MATERIA_TS_TOKEN_MANAGED_WRITE, MATERIA_TS_TOKEN_GRAFANA]);

      const result = await runClever(['ts', 'tokens', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌──────────────────────────────────────────────┬───────┬─────────┬────────┬──────────┬────────────┬──────────────────┬──────────────────┐
          │ ID                                           │ KIND  │ NAME    │ STATUS │ LABELS   │ TAGS       │ CREATION         │ EXPIRATION       │
          ├──────────────────────────────────────────────┼───────┼─────────┼────────┼──────────┼────────────┼──────────────────┼──────────────────┤
          │ ${MATERIA_TS_TOKEN_MANAGED_WRITE.id} │ WRITE │ managed │ ACTIVE │          │            │ 2026-01-01 00:00 │ 2026-01-31 00:00 │
          │ ${MATERIA_TS_TOKEN_GRAFANA.id} │ READ  │ grafana │ ACTIVE │ env=prod │ monitoring │ 2026-01-01 00:10 │ 2026-01-15 00:10 │
          └──────────────────────────────────────────────┴───────┴─────────┴────────┴──────────┴────────────┴──────────────────┴──────────────────┘
        `,
      });
    });

    it('should list the tokens with their values, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', TOKENS_PATH, 200, [MATERIA_TS_TOKEN_GRAFANA]);

      const result = await runClever(['ts', 'tokens', ADDON_MATERIA_TS.name, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [MATERIA_TS_TOKEN_GRAFANA] });
    });

    it('with --include-expired and --include-revoked, should ask the API for these tokens too', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', TOKENS_PATH, 200, []);

      const result = await runClever([
        'ts',
        'tokens',
        ADDON_MATERIA_TS.name,
        '--include-expired',
        '--include-revoked',
        '--format',
        'json',
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [] });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'GET', path: TOKENS_PATH }), [
        { method: 'GET', path: TOKENS_PATH, query: { includeExpired: 'true', includeRevoked: 'true' } },
      ]);
    });

    it('with --org and no token, should suggest to create one on this add-on, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN', addons: [ADDON_MATERIA_TS] }] }),
      );
      await apiMock.respond(
        'GET',
        `/tenants/${ORGANISATION_FOO.id}/materiats/${ADDON_MATERIA_TS.realId}/tokens`,
        200,
        [],
      );

      const result = await runClever(['ts', 'tokens', ADDON_MATERIA_TS.name, '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🔎 No token found on my-ts-addon, create one with clever ts tokens create ${ADDON_MATERIA_TS.realId} --kind <kind>`,
      });
    });
  });

  describe('HTTP errors', () => {
    it('with the tokens of an add-on that does not exist anymore, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', TOKENS_PATH, 404, {
        code: 'clever.core.not-found',
        context: { kind: 'addon', name: ADDON_MATERIA_TS.realId },
        error: `The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
        requestId: '00000000000000000000000000000000-0000000000000000',
      });

      const result = await runClever(['ts', 'tokens', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
      });
    });
  });
});
