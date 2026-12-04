import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import {
  ES_CLUSTER_DEPLOYED,
  ES_CLUSTER_PROVISIONING,
  ES_CREDENTIALS_DEPLOYED,
} from '../../../test/fixtures/elasticsearch.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`;

describe('clever es get', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a cluster ID, should print the cluster in a table, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 200, ES_CLUSTER_DEPLOYED);

      const result = await runClever(['es', 'get', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────────┬───────────────────────────────────────────────────────────┐
          │ FIELD         │ VALUE                                                     │
          ├───────────────┼───────────────────────────────────────────────────────────┤
          │ Name          │ my-es-cluster                                             │
          │ ID            │ ${ES_CLUSTER_DEPLOYED.id} │
          │ Status        │ deployed                                                  │
          │ Version       │ 9.5.6                                                     │
          │ Nodes         │ 3 × M                                                     │
          │ Network Group │ ${ES_CLUSTER_DEPLOYED.networkGroupId}                   │
          │ Username      │ uK3vT9qLm2ZsP0aWb7Yc                                      │
          │ Created       │ 2026-11-23T10:12:04.29231Z                                │
          └───────────────┴───────────────────────────────────────────────────────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}` }]);
    });

    it('with a cluster ID, should print the raw cluster in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 200, ES_CLUSTER_DEPLOYED);

      const result = await runClever(['es', 'get', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id, '-F', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: ES_CLUSTER_DEPLOYED });
    });

    it('with a cluster name, should find the cluster in the list and print it in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_PROVISIONING, ES_CLUSTER_DEPLOYED]);

      const result = await runClever(['es', 'get', 'my-es-cluster', '--org', ORGANISATION_FOO.id, '-F', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: ES_CLUSTER_DEPLOYED });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: CLUSTERS_PATH }]);
    });

    it('with --with-credentials, should add the password to the table, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond(
        'GET',
        `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}/credentials`,
        200,
        ES_CREDENTIALS_DEPLOYED,
      );

      const result = await runClever([
        'es',
        'get',
        ES_CLUSTER_DEPLOYED.id,
        '--org',
        ORGANISATION_FOO.id,
        '--with-credentials',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────────┬───────────────────────────────────────────────────────────┐
          │ FIELD         │ VALUE                                                     │
          ├───────────────┼───────────────────────────────────────────────────────────┤
          │ Name          │ my-es-cluster                                             │
          │ ID            │ ${ES_CLUSTER_DEPLOYED.id} │
          │ Status        │ deployed                                                  │
          │ Version       │ 9.5.6                                                     │
          │ Nodes         │ 3 × M                                                     │
          │ Network Group │ ${ES_CLUSTER_DEPLOYED.networkGroupId}                   │
          │ Username      │ uK3vT9qLm2ZsP0aWb7Yc                                      │
          │ Created       │ 2026-11-23T10:12:04.29231Z                                │
          │ Password      │ fixture-password-0123                                     │
          └───────────────┴───────────────────────────────────────────────────────────┘
        `,
      });
    });

    it('with --with-credentials, should add the password at the top level of the cluster in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond(
        'GET',
        `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}/credentials`,
        200,
        ES_CREDENTIALS_DEPLOYED,
      );

      const result = await runClever([
        'es',
        'get',
        ES_CLUSTER_DEPLOYED.id,
        '--org',
        ORGANISATION_FOO.id,
        '--with-credentials',
        '--format',
        'json',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: { ...ES_CLUSTER_DEPLOYED, password: ES_CREDENTIALS_DEPLOYED.password },
      });
    });
  });

  describe('Blocking API state', () => {
    it('with a name matching no cluster, should print an error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_DEPLOYED]);

      const result = await runClever(['es', 'get', 'unknown-cluster', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch: /No Elasticsearch cluster found with the name unknown-cluster/,
      });
    });

    it('with a name matching several clusters, should list them and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [
        ES_CLUSTER_DEPLOYED,
        { ...ES_CLUSTER_PROVISIONING, name: ES_CLUSTER_DEPLOYED.name },
      ]);

      const result = await runClever(['es', 'get', 'my-es-cluster', '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch: new RegExp(
          `Ambiguous name my-es-cluster, use the ID instead:[\\s\\S]*${ES_CLUSTER_DEPLOYED.id}[\\s\\S]*${ES_CLUSTER_PROVISIONING.id}`,
        ),
      });
    });
  });

  describe('HTTP errors', () => {
    it('with an unknown cluster ID, should print the API error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 404, {
        code: 'clever.core.not-found',
        error: `${ES_CLUSTER_DEPLOYED.id} not found, operation=[Get]`,
      });

      const result = await runClever(['es', 'get', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /not found, operation=\[Get\]/ });
    });

    it('with --with-credentials and a role other than Admin, should explain that the Admin role is required', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond('GET', `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}/credentials`, 403, {
        code: 'clever.auth.forbidden',
        error: 'Forbidden',
      });

      const result = await runClever([
        'es',
        'get',
        ES_CLUSTER_DEPLOYED.id,
        '--org',
        ORGANISATION_FOO.id,
        '--with-credentials',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch: /Reading the credentials of a cluster requires the Admin role/,
      });
    });
  });
});
