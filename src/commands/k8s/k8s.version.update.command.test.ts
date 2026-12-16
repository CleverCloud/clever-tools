import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_VERSION_CHECK } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const VERSION_PATH = `${CLUSTER_PATH}/version`;
const FOLLOW = `follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`;

describe('clever k8s version update', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a newer --target, should upgrade the whole cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);
      await apiMock.respond('POST', `${VERSION_PATH}/update`, 200, { ...KUBERNETES_CLUSTER, status: 'UPDATING' });

      const result = await runClever(['k8s', 'version', 'update', KUBERNETES_CLUSTER.id, '--target', '1.37']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ ${KUBERNETES_CLUSTER.name} is upgrading to 1.37, ${FOLLOW}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check` },
        { method: 'POST', path: `${VERSION_PATH}/update`, body: { targetVersion: '1.37' } },
      ]);
    });

    it('with --scope workers and no --target, should upgrade the workers to the version of the control plane', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, {
        ...KUBERNETES_VERSION_CHECK,
        workerVersions: { 'v1.35.4': 1 },
        workersInSync: false,
      });
      await apiMock.respond('POST', `${VERSION_PATH}/update`, 200, { ...KUBERNETES_CLUSTER, status: 'UPDATING' });

      const result = await runClever([
        'k8s',
        'version',
        'update',
        KUBERNETES_CLUSTER.id,
        '--scope',
        'workers',
        '--drain-policy',
        'force',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ The workers of ${KUBERNETES_CLUSTER.name} are upgrading to 1.36, ${FOLLOW}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check`, query: { workers: 'true' } },
        {
          method: 'POST',
          path: `${VERSION_PATH}/update`,
          body: { targetVersion: '1.36', scope: 'WORKERS', drainPolicy: 'FORCE' },
        },
      ]);
    });

    it('with --scope workers and workers in sync, should say their nodes are replaced at the same version', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, {
        ...KUBERNETES_VERSION_CHECK,
        workerVersions: { 'v1.36.8': 1 },
        workersInSync: true,
      });
      await apiMock.respond('POST', `${VERSION_PATH}/update`, 200, { ...KUBERNETES_CLUSTER, status: 'UPDATING' });

      const result = await runClever(['k8s', 'version', 'update', KUBERNETES_CLUSTER.id, '--scope', 'workers']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ The workers of ${KUBERNETES_CLUSTER.name} already run 1.36: their nodes are being replaced, ${FOLLOW}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check`, query: { workers: 'true' } },
        { method: 'POST', path: `${VERSION_PATH}/update`, body: { targetVersion: '1.36', scope: 'WORKERS' } },
      ]);
    });

    it('with the installed version and no scope, should not upgrade', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'update', KUBERNETES_CLUSTER.id, '--target', '1.36']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ ${KUBERNETES_CLUSTER.name} is already at version 1.36`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check` },
      ]);
    });

    it('with no --target and no newer version, should say the cluster is up-to-date without asking', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, {
        ...KUBERNETES_VERSION_CHECK,
        available: ['1.36', '1.35', '1.9'],
        latest: '1.36',
        needUpdate: false,
      });

      const result = await runClever(['k8s', 'version', 'update', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ ${KUBERNETES_CLUSTER.name} is up-to-date (1.36)`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: `${VERSION_PATH}/check` },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with an unknown scope, should fail with a usage error without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever([
        'k8s',
        'version',
        'update',
        KUBERNETES_CLUSTER.id,
        '--target',
        '1.37',
        '--scope',
        'nodes',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'scope: Invalid option: expected one of "all"|"control-plane"|"workers"',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });
});
