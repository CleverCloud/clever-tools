import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_VERSION_CHECK } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const VERSION_PATH = `${CLUSTER_PATH}/version`;

describe('clever k8s version check', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with an upgrade available and no terminal, should print the update command', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 An upgrade is available for my-cluster
             • Installed version: 1.36
             • Latest version: 1.37

          To update it: clever k8s version update kubernetes_00000000-0000-4000-8000-000000000700 --target 1.37
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check` },
      ]);
    });

    it('with workers out of sync on an active cluster, should suggest to upgrade the workers first', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, {
        ...KUBERNETES_VERSION_CHECK,
        workerVersions: { 'v1.35.4': 2 },
        workersInSync: false,
      });

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id, '--workers']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 An upgrade is available for my-cluster
             • Installed version: 1.36
             • Latest version: 1.37
             • Worker versions: v1.35.4 (2 nodes), not in sync with 1.36

          To bring the workers to 1.36: clever k8s version update kubernetes_00000000-0000-4000-8000-000000000700 --scope workers

          To update it: clever k8s version update kubernetes_00000000-0000-4000-8000-000000000700 --target 1.37
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check`, query: { workers: 'true' } },
      ]);
    });

    it('with a cluster that is updating, should say an upgrade waits for it to be active', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'UPDATING' });
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id, '--workers']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 An upgrade is available for my-cluster
             • Installed version: 1.36
             • Latest version: 1.37
             • Worker versions: unknown, the cluster is not ACTIVE, has no worker node (the control plane nodes of ALL_IN_ONE are not counted), or did not answer

          The cluster is UPDATING: an upgrade can start once it is ACTIVE
        `,
      });
    });

    it('with a cluster whose upgrade failed to drain a node, should suggest to resume it with the force drain policy', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'FAILED',
        failure: {
          operation: 'CLUSTER_UPGRADE',
          step: 'DRAIN',
          message: 'Node would not drain',
          occurredAt: '2026-01-01T00:10:00Z',
        },
      });
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 An upgrade is available for my-cluster
             • Installed version: 1.36
             • Latest version: 1.37

          The cluster is FAILED: it cannot be upgraded. To retry the operation that failed and delete the nodes that would not drain anyway: clever k8s resume ${KUBERNETES_CLUSTER.id} --drain-policy force
        `,
      });
    });

    it('with an up-to-date cluster whose deletion failed, should suggest to delete it again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'FAILED',
        failure: {
          operation: 'CLUSTER_DELETE',
          step: null,
          message: 'Network Group not deleted',
          occurredAt: '2026-01-01T00:10:00Z',
        },
      });
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, {
        ...KUBERNETES_VERSION_CHECK,
        latest: '1.36',
        needUpdate: false,
      });

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ✓ my-cluster is up-to-date (1.36)

          The cluster is FAILED: it cannot be upgraded. To delete it again: clever k8s delete ${KUBERNETES_CLUSTER.id}
        `,
      });
    });

    it('with a deleted cluster, should say it cannot be upgraded', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DELETED' });

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `${KUBERNETES_CLUSTER.name} is deleted: it cannot be upgraded`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });

    it('with --format json, should print the versions without getting the cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: KUBERNETES_VERSION_CHECK });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: `${VERSION_PATH}/check` },
      ]);
    });
  });
});
