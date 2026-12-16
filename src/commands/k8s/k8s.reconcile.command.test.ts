import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const DISPLAY = `my-cluster (${KUBERNETES_CLUSTER.id})`;

describe('clever k8s reconcile', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with an active cluster, should reconcile its components and tell how to follow it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Kubernetes cluster ${DISPLAY} is being reconciled, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/plugins/reconcile` },
      ]);
    });

    it('with --watch, should wait until the cluster is active again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id, '--watch']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Kubernetes cluster ${DISPLAY} is ACTIVE`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/plugins/reconcile` },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });

    it('with --watch and a poll the API fails to answer, should poll again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respondSequence('GET', CLUSTER_PATH, [
        { status: 200, body: KUBERNETES_CLUSTER },
        { status: 503, body: { code: 'clever.core.unavailable', message: 'Service unavailable' } },
        { status: 200, body: KUBERNETES_CLUSTER },
      ]);
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id, '--watch']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ⚠️  Could not get the cluster (Service unavailable), trying again
          ✓ Kubernetes cluster ${DISPLAY} is ACTIVE
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/plugins/reconcile` },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with a cluster being deleted, should fail without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DELETING' });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Kubernetes cluster ${DISPLAY} is being deleted: it cannot be reconciled`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('HTTP errors', () => {
    it('with a cluster that is not active, should print the API refusal', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' });
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 409, {
        code: 'clever.kubernetes.plugin-reconcile-error',
        message: `Cannot reconcile plugins for cluster ${KUBERNETES_CLUSTER.id} in status DEPLOYING`,
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cannot reconcile plugins for cluster ${KUBERNETES_CLUSTER.id} in status DEPLOYING`,
      });
    });

    it('with --watch and polls that keep failing, should stop watching and tell how to follow the operation', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // A proxy page, with no message of the API
      await apiMock.respondSequence('GET', CLUSTER_PATH, [
        { status: 200, body: KUBERNETES_CLUSTER },
        { status: 502, body: '<html><body>Bad Gateway</body></html>' },
      ]);
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id, '--watch']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: `
          ⚠️  Could not get the cluster (HTTP 502), trying again
          ⚠️  Could not get the cluster (HTTP 502), trying again
        `,
        stderrText: `[ERROR] Could not get the cluster (HTTP 502): the watch stopped, but not the reconciliation, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
    });

    it('with --watch and a cluster the API no longer finds, should stop at once', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respondSequence('GET', CLUSTER_PATH, [{ status: 200, body: KUBERNETES_CLUSTER }, { status: 404 }]);
      await apiMock.respond('POST', `${CLUSTER_PATH}/plugins/reconcile`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
      });

      const result = await runClever(['k8s', 'reconcile', KUBERNETES_CLUSTER.id, '--watch']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] No Kubernetes cluster ${KUBERNETES_CLUSTER.id} in your personal space, list them with clever k8s list`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/plugins/reconcile` },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });
});
