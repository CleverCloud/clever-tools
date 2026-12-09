import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ES_CLUSTER_DEPLOYED, ES_CLUSTER_PROVISIONING } from '../../../test/fixtures/elasticsearch.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever es list', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --org as an ID and two clusters, should list them in a table, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`, 200, [
        ES_CLUSTER_DEPLOYED,
        ES_CLUSTER_PROVISIONING,
      ]);

      const result = await runClever(['es', 'list', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────────┬───────────────────────────────────────────────────────────┬──────────────┬─────────┬───────┐
          │ NAME          │ ID                                                        │ STATUS       │ VERSION │ NODES │
          ├───────────────┼───────────────────────────────────────────────────────────┼──────────────┼─────────┼───────┤
          │ my-es-cluster │ ${ES_CLUSTER_DEPLOYED.id} │ deployed     │ 9.5.6   │ 3 × M │
          │ my-es-staging │ ${ES_CLUSTER_PROVISIONING.id} │ provisioning │ 9.4.9   │ 3 × L │
          └───────────────┴───────────────────────────────────────────────────────────┴──────────────┴─────────┴───────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters` },
      ]);
    });

    it('with --org as a name, should resolve the organisation and list its clusters', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`, 200, [
        ES_CLUSTER_DEPLOYED,
      ]);

      const result = await runClever(['es', 'list', '--org', 'Foo Inc', '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [ES_CLUSTER_DEPLOYED] });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters` },
      ]);
    });

    it('with no --org, should list the clusters of the personal space', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${USER_SELF.id}/clusters`, 200, [
        ES_CLUSTER_DEPLOYED,
      ]);

      const result = await runClever(['es', 'list', '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [ES_CLUSTER_DEPLOYED] });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: `/v4/elasticsearch/organisations/${USER_SELF.id}/clusters` },
      ]);
    });

    it('with no cluster, should suggest to create one, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`, 200, []);

      const result = await runClever(['es', 'list', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: '🔎 No cluster found, create one with clever es create',
      });
    });

    it('with no cluster, should print an empty list in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`, 200, []);

      const result = await runClever(['es', 'list', '--org', ORGANISATION_FOO.id, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [] });
    });
  });

  describe('HTTP errors', () => {
    it('with an organisation that is not allowlisted, should print the API error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`, 403, {
        code: 'clever.auth.forbidden',
        error: `Organisation ${ORGANISATION_FOO.id} isn't allow-listed for the requested resource.`,
      });

      const result = await runClever(['es', 'list', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch: /isn't allow-listed for the requested resource/,
      });
    });
  });
});
