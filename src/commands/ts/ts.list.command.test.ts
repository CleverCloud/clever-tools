import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS, ADDON_POSTGRESQL } from '../../../test/fixtures/addon.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever ts list', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with no --org, should list the Materia TS add-ons of the personal space only, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v2/organisations/${USER_SELF.id}/addons`, 200, [
        ADDON_POSTGRESQL,
        ADDON_MATERIA_TS,
      ]);

      const result = await runClever(['ts', 'list']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────────────────────────────────────┬─────────────┐
          │ ID                                      │ NAME        │
          ├─────────────────────────────────────────┼─────────────┤
          │ ${ADDON_MATERIA_TS.realId} │ my-ts-addon │
          └─────────────────────────────────────────┴─────────────┘
        `,
      });
    });

    it('with --org as a name, should list the Materia TS add-ons of the organisation, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/addons`, 200, [ADDON_MATERIA_TS]);

      const result = await runClever(['ts', 'list', '--org', 'Foo Inc', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: [
          {
            ownerId: ORGANISATION_FOO.id,
            addonId: ADDON_MATERIA_TS.id,
            materiaTsId: ADDON_MATERIA_TS.realId,
            name: ADDON_MATERIA_TS.name,
          },
        ],
      });
    });

    it('with --org and no Materia TS add-on, should suggest to create one in this organisation, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/addons`, 200, [ADDON_POSTGRESQL]);

      const result = await runClever(['ts', 'list', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🔎 No Materia TS add-on found, create one with clever addon create ts <addon-name> --org "${ORGANISATION_FOO.id}"`,
      });
    });
  });

  describe('Blocking API state', () => {
    it('with --org as a name matching no organisation, should exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary());

      const result = await runClever(['ts', 'list', '--org', 'Unknown Inc']);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] Organisation not found' });
    });
  });

  describe('HTTP errors', () => {
    it('with the add-ons of the organisation refused, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/addons`, 403, {
        id: 3003,
        type: 'error',
        message: 'You are not allowed to list the add-ons of this organisation',
      });

      const result = await runClever(['ts', 'list', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] You are not allowed to list the add-ons of this organisation',
      });
    });
  });
});
