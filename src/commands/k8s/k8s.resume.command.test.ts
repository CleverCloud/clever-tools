import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`;
const CLUSTER_PATH = `${CLUSTERS_PATH}/${KUBERNETES_CLUSTER.id}`;
const DISPLAY = `my-cluster (${KUBERNETES_CLUSTER.id})`;

function failedCluster(operation: string, step: string) {
  return {
    ...KUBERNETES_CLUSTER,
    status: 'FAILED',
    failure: { operation, step, message: 'It failed.', occurredAt: '2026-01-01T00:10:00Z' },
  };
}

describe('clever k8s resume', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a failed upgrade and --drain-policy force, should resume it with that policy', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      const failed = failedCluster('CLUSTER_UPGRADE', 'DRAIN');
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, failed);
      await apiMock.respond('POST', `${CLUSTER_PATH}/resume`, 200, { ...failed, status: 'UPDATING', failure: null });

      const result = await runClever(['k8s', 'resume', KUBERNETES_CLUSTER.id, '--drain-policy', 'force']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Kubernetes cluster ${DISPLAY} is being resumed, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/resume`, body: { drainPolicy: 'FORCE' } },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with an unknown drain policy, should fail with a usage error without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever(['k8s', 'resume', KUBERNETES_CLUSTER.id, '--drain-policy', 'soft']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'drain-policy: Invalid option: expected one of "strict"|"force"',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a deleted cluster, should fail without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DELETED' });

      const result = await runClever(['k8s', 'resume', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Kubernetes cluster ${DISPLAY} is deleted: it cannot be resumed`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('HTTP errors', () => {
    it('with an active cluster, should print the API refusal', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('POST', `${CLUSTER_PATH}/resume`, 409, {
        code: 'clever.kubernetes.invalid-state',
        message: 'Cannot resume cluster in status Active',
      });

      const result = await runClever(['k8s', 'resume', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Cannot resume cluster in status Active',
      });
    });
  });
});
