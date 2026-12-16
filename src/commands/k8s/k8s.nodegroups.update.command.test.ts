import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const NODE_GROUPS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/node-groups`;
const NODE_GROUP_PATH = `${NODE_GROUPS_PATH}/${KUBERNETES_NODE_GROUP.id}`;

describe('clever k8s nodegroups update', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a node group name, --name, --count and --drain-policy, should send them with the current values', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUPS_PATH, 200, [KUBERNETES_NODE_GROUP]);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);
      await apiMock.respond('PATCH', NODE_GROUP_PATH, 200, {
        ...KUBERNETES_NODE_GROUP,
        name: 'workers',
        targetNodeCount: 0,
        status: 'RESIZING',
      });

      const result = await runClever([
        'k8s',
        'nodegroups',
        'update',
        KUBERNETES_CLUSTER.id,
        'default',
        '--name',
        'workers',
        '--count',
        '0',
        '--drain-policy',
        'force',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Node group workers is being resized, follow it with clever k8s nodegroups get ${KUBERNETES_CLUSTER.id} ${KUBERNETES_NODE_GROUP.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUPS_PATH },
        { method: 'GET', path: NODE_GROUP_PATH },
        {
          method: 'PATCH',
          path: NODE_GROUP_PATH,
          body: { name: 'workers', targetNodeCount: 0, drainPolicy: 'FORCE' },
        },
      ]);
    });

    it('with --drain-policy only, should retry the node group with it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);
      await apiMock.respond('PATCH', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);

      const result = await runClever([
        'k8s',
        'nodegroups',
        'update',
        KUBERNETES_CLUSTER.id,
        KUBERNETES_NODE_GROUP.id,
        '--drain-policy',
        'force',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Node group ${KUBERNETES_NODE_GROUP.name} updated, follow it with clever k8s nodegroups get ${KUBERNETES_CLUSTER.id} ${KUBERNETES_NODE_GROUP.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
        {
          method: 'PATCH',
          path: NODE_GROUP_PATH,
          body: {
            name: KUBERNETES_NODE_GROUP.name,
            targetNodeCount: KUBERNETES_NODE_GROUP.targetNodeCount,
            drainPolicy: 'FORCE',
          },
        },
      ]);
    });
  });

  describe('Blocking API state', () => {
    it('with a cluster that is not active, should print why the node group cannot change', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, KUBERNETES_NODE_GROUP);
      await apiMock.respond('PATCH', NODE_GROUP_PATH, 409, {
        code: 'clever.kubernetes.cluster-active-operation',
        message: `Cannot modify node groups while cluster ${KUBERNETES_CLUSTER.id} is RECONCILING`,
      });

      const result = await runClever([
        'k8s',
        'nodegroups',
        'update',
        KUBERNETES_CLUSTER.id,
        KUBERNETES_NODE_GROUP.id,
        '--count',
        '2',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cannot modify node groups while cluster ${KUBERNETES_CLUSTER.id} is RECONCILING`,
      });
    });
  });
});
