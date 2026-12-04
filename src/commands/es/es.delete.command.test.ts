import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ES_CLUSTER_DEPLOYED } from '../../../test/fixtures/elasticsearch.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/elasticsearch/organisations/${ORGANISATION_FOO.id}/clusters`;
const CLUSTER_PATH = `${CLUSTERS_PATH}/${ES_CLUSTER_DEPLOYED.id}`;
const NOT_FOUND = {
  code: 'clever.core.not-found',
  error: `${ES_CLUSTER_DEPLOYED.id} not found, operation=[Get]`,
};
const STARTED_LINE = `✓ Elasticsearch cluster my-es-cluster (${ES_CLUSTER_DEPLOYED.id}) deletion started`;
const DELETED_LINE = `✓ Elasticsearch cluster my-es-cluster (${ES_CLUSTER_DEPLOYED.id}) successfully deleted`;

describe('clever es delete', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --yes and a cluster ID, should delete the cluster and print that the deletion started', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTER_PATH, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);

      const result = await runClever(['es', 'delete', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id, '--yes']);

      assertCleverResult(result, { exitCode: 0, stdoutText: STARTED_LINE });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'DELETE', path: CLUSTER_PATH },
      ]);
    });

    it('with -y and a cluster name, should find the cluster in the list and delete it by ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_DEPLOYED]);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);

      const result = await runClever(['es', 'delete', 'my-es-cluster', '--org', ORGANISATION_FOO.id, '-y']);

      assertCleverResult(result, { exitCode: 0, stdoutText: STARTED_LINE });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: CLUSTERS_PATH },
        { method: 'DELETE', path: CLUSTER_PATH },
      ]);
    });

    it('with --watch and a cluster that is gone right after the deletion, should print that it is deleted', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_DEPLOYED]);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);
      await apiMock.respond('GET', CLUSTER_PATH, 404, NOT_FOUND);

      const result = await runClever([
        'es',
        'delete',
        'my-es-cluster',
        '--org',
        ORGANISATION_FOO.id,
        '--yes',
        '--watch',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${STARTED_LINE}

          ${DELETED_LINE}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: CLUSTERS_PATH },
        { method: 'DELETE', path: CLUSTER_PATH },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });

    it('with -w and a cluster still deleting, should wait 10 seconds, poll it until it is gone and print that it is deleted', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_DEPLOYED]);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);
      await apiMock.respondSequence('GET', CLUSTER_PATH, [
        { status: 200, body: { ...ES_CLUSTER_DEPLOYED, deploymentStatus: 'deleting' } },
        { status: 404, body: NOT_FOUND },
      ]);

      const result = await runClever(['es', 'delete', 'my-es-cluster', '--org', ORGANISATION_FOO.id, '--yes', '-w'], {
        timeout: 60_000,
      });

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ${STARTED_LINE}
          ⏳ Cluster status: deleting. Waiting for 10s before checking again...

          ${DELETED_LINE}
        `,
      });
    });
  });

  describe('CLI errors', () => {
    it('without --yes and without a terminal, should print an error and not delete the cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTER_PATH, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);

      const result = await runClever(['es', 'delete', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'DELETE', path: CLUSTER_PATH }), []);
    });

    it.todo('with a terminal and the answer "y", should delete the cluster');
    it.todo('with a terminal and the answer "n", should not delete the cluster');
  });

  describe('Blocking API state', () => {
    it('with --watch and a cluster that ends up halted, should print an error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [ES_CLUSTER_DEPLOYED]);
      await apiMock.respond('DELETE', CLUSTER_PATH, 204);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...ES_CLUSTER_DEPLOYED, deploymentStatus: 'halted' });

      const result = await runClever([
        'es',
        'delete',
        'my-es-cluster',
        '--org',
        ORGANISATION_FOO.id,
        '--yes',
        '--watch',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: STARTED_LINE,
        stderrMatch: new RegExp(`Cluster my-es-cluster \\(${ES_CLUSTER_DEPLOYED.id}\\) deletion halted`),
      });
    });
  });

  describe('HTTP errors', () => {
    it('with a DELETE answering 403, should print the API error and exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ es: true });
      await apiMock.respond('GET', CLUSTER_PATH, 200, ES_CLUSTER_DEPLOYED);
      await apiMock.respond('DELETE', CLUSTER_PATH, 403, { code: 'clever.auth.forbidden', error: 'Forbidden' });

      const result = await runClever(['es', 'delete', ES_CLUSTER_DEPLOYED.id, '--org', ORGANISATION_FOO.id, '--yes']);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] Forbidden' });
    });
  });
});
