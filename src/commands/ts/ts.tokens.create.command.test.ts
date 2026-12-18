import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS_TOKEN_GRAFANA } from '../../../test/fixtures/materia-ts.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const TOKENS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}/tokens`;

describe('clever ts tokens create', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with every option, should send them and print the token, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('POST', TOKENS_PATH, 201, MATERIA_TS_TOKEN_GRAFANA);

      const result = await runClever([
        'ts',
        'tokens',
        'create',
        ADDON_MATERIA_TS.name,
        '--kind',
        'read',
        '--name',
        'grafana',
        '--description',
        'Dashboards',
        '--expiration',
        '2026-01-15T00:10:00Z',
        '--tag',
        'monitoring',
        '--label',
        'env=prod',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ✓ READ token successfully created! Store it securely.

            - Token ID   : ${MATERIA_TS_TOKEN_GRAFANA.id}
            - Token      : fake-grafana-read-token
            - Expiration : 2026-01-15 00:10
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        {
          method: 'POST',
          path: TOKENS_PATH,
          body: {
            kind: 'READ',
            name: 'grafana',
            description: 'Dashboards',
            expiresAt: '2026-01-15T00:10:00.000Z',
            tags: ['monitoring'],
            labels: { env: 'prod' },
          },
        },
      ]);
    });

    it('with only --kind, should let the API pick the defaults, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('POST', TOKENS_PATH, 201, MATERIA_TS_TOKEN_GRAFANA);

      const result = await runClever(['ts', 'tokens', 'create', ADDON_MATERIA_TS.name, '--kind', 'read', '-F', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: MATERIA_TS_TOKEN_GRAFANA });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        {
          method: 'POST',
          path: TOKENS_PATH,
          body: { kind: 'READ', name: null, description: null, tags: [], labels: null },
        },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('without --kind, should exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'tokens', 'create', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, { exitCode: 1, usageError: 'kind: missing value' });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with the same label twice, should refuse it and send nothing', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever([
        'ts',
        'tokens',
        'create',
        ADDON_MATERIA_TS.name,
        '--kind',
        'read',
        '--label',
        'env=prod',
        '--label',
        'env=dev',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'label: Label env is given twice, a token takes one value per label',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('HTTP errors', () => {
    it('with an expiration refused by the API, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('POST', TOKENS_PATH, 400, {
        code: 'clever.materiats.token.invalid-expiry',
        context: { maxExpiresAt: '2027-01-01T00:00:00Z' },
        error: 'expiresAt must be in the future and no later than 2027-01-01T00:00:00Z.',
        requestId: '00000000000000000000000000000000-0000000000000000',
      });

      const result = await runClever(['ts', 'tokens', 'create', ADDON_MATERIA_TS.name, '--kind', 'read', '-e', '2y']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] expiresAt must be in the future and no later than 2027-01-01T00:00:00Z.',
      });
    });
  });
});
