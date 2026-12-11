import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS, ADDON_POSTGRESQL } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS } from '../../../test/fixtures/materia-ts.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const MATERIA_TS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}`;
const ENV_PATH = `/v2/organisations/${USER_SELF.id}/addons/${ADDON_MATERIA_TS.id}/env`;
// The token variables are left out: the command only reads TS_URL
const ENV_VARS = [
  { name: 'TS_HOST', value: 'materiats.example.com' },
  { name: 'TS_URL', value: 'https://materiats.example.com/api/v0' },
];

describe('clever ts get', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with the add-on name, should show the add-on, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 200, MATERIA_TS);
      await apiMock.respond('GET', ENV_PATH, 200, ENV_VARS);

      const result = await runClever(['ts', 'get', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────────────────────┬─────────────────────────────────────────────┐
          │ FIELD                   │ VALUE                                       │
          ├─────────────────────────┼─────────────────────────────────────────────┤
          │ Name                    │ my-ts-addon                                 │
          │ ID                      │ ${ADDON_MATERIA_TS.realId}     │
          │ Owner ID                │ ${USER_SELF.id}   │
          │ Plan                    │ BASE                                        │
          │ Endpoint                │ https://materiats.example.com/api/v0        │
          │ Warp 10 version         │ 3.5.0.16                                    │
          │ Location                │ region_aad32a21-24f8-40b3-a750-baab218d927b │
          │ Active series per month │ 10000                                       │
          │ Points per day          │ 86400                                       │
          │ Token renewal period    │ P1D                                         │
          └─────────────────────────┴─────────────────────────────────────────────┘
        `,
      });
    });

    it('with the real ID, should show the add-on with materiaTsId, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 200, MATERIA_TS);
      await apiMock.respond('GET', ENV_PATH, 200, ENV_VARS);

      const result = await runClever(['ts', 'get', ADDON_MATERIA_TS.realId, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: {
          name: ADDON_MATERIA_TS.name,
          materiaTsId: ADDON_MATERIA_TS.realId,
          addonId: ADDON_MATERIA_TS.id,
          ownerId: USER_SELF.id,
          plan: 'BASE',
          maxActiveSeries: 10000,
          maxPointsPerDay: 86400,
          warp10Cluster: { version: '3.5.0.16', location: 'region_aad32a21-24f8-40b3-a750-baab218d927b' },
          tokenRenewalPeriod: 'P1D',
          endpoint: 'https://materiats.example.com/api/v0',
        },
      });
    });
  });

  describe('CLI errors', () => {
    it('without the add-on, should exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'get']);

      assertCleverResult(result, { exitCode: 1, usageError: 'ts-id|addon-id|addon-name: missing value' });
    });
  });

  describe('Blocking API state', () => {
    it('with an add-on of another kind, should say that it is not a Materia TS add-on', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_POSTGRESQL] } }));

      const result = await runClever(['ts', 'get', ADDON_POSTGRESQL.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Add-on my-postgresql-addon is not a Materia TS add-on',
      });
    });

    it('with an unknown add-on, should say that it is not found', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));

      const result = await runClever(['ts', 'get', 'unknown-addon']);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] Add-on unknown-addon not found' });
    });
  });

  describe('HTTP errors', () => {
    it('with the Materia TS API answering 404, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('GET', MATERIA_TS_PATH, 404, {
        code: 'clever.core.not-found',
        context: { kind: 'addon', name: ADDON_MATERIA_TS.realId },
        error: `The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
        requestId: '00000000000000000000000000000000-0000000000000000',
      });
      await apiMock.respond('GET', ENV_PATH, 200, ENV_VARS);

      const result = await runClever(['ts', 'get', ADDON_MATERIA_TS.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The add-on '${ADDON_MATERIA_TS.realId}' does not exist.`,
      });
    });
  });
});
