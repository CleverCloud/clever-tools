import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const NODE_GROUP_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/node-groups/${KUBERNETES_NODE_GROUP.id}`;
const NODE_GROUP_DISPLAY = `${KUBERNETES_NODE_GROUP.name} (${KUBERNETES_NODE_GROUP.id})`;

describe('clever k8s nodegroups delete', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --yes, should delete the node group and say how to follow it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);
      await apiMock.respond('DELETE', NODE_GROUP_PATH, 200, { ...KUBERNETES_NODE_GROUP, status: 'TO_TERMINATE' });

      const result = await runClever([
        'k8s',
        'nodegroups',
        'delete',
        KUBERNETES_CLUSTER.id,
        KUBERNETES_NODE_GROUP.id,
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Node group ${NODE_GROUP_DISPLAY} is being deleted, follow it with clever k8s nodegroups get ${KUBERNETES_CLUSTER.id} ${KUBERNETES_NODE_GROUP.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
        { method: 'DELETE', path: NODE_GROUP_PATH },
      ]);
    });

    it('with a node group already deleted, should say so without deleting it again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, { ...KUBERNETES_NODE_GROUP, status: 'DELETED' });

      const result = await runClever(['k8s', 'nodegroups', 'delete', KUBERNETES_CLUSTER.id, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `Node group ${NODE_GROUP_DISPLAY} is already deleted`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
      ]);
    });

    it('with a node group being deleted, should say so without deleting it again', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, { ...KUBERNETES_NODE_GROUP, status: 'TERMINATING' });

      const result = await runClever(['k8s', 'nodegroups', 'delete', KUBERNETES_CLUSTER.id, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `Node group ${NODE_GROUP_DISPLAY} is already being deleted`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('without --yes nor a terminal, should fail before deleting', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);

      const result = await runClever(['k8s', 'nodegroups', 'delete', KUBERNETES_CLUSTER.id, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
      ]);
    });
  });
});
