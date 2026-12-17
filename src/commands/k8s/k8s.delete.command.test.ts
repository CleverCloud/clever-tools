import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;

describe('clever k8s delete', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --yes, should delete the cluster and say how to follow it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('DELETE', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'TO_DELETE' });

      const result = await runClever(['k8s', 'delete', KUBERNETES_CLUSTER.id, '--yes']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Kubernetes cluster ${KUBERNETES_CLUSTER.name} (${KUBERNETES_CLUSTER.id}) is being deleted, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'DELETE', path: CLUSTER_PATH },
      ]);
    });

    it('with a cluster already deleted, should say so without deleting it again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DELETED' });

      const result = await runClever(['k8s', 'delete', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `Kubernetes cluster ${KUBERNETES_CLUSTER.name} (${KUBERNETES_CLUSTER.id}) is already deleted`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('without --yes nor a terminal, should fail before deleting', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'delete', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '⚠️  The Network Group of the cluster is deleted with it, when it was created with the cluster.',
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });
});
