import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const NODE_GROUP_PATH = `${CLUSTER_PATH}/node-groups/${KUBERNETES_NODE_GROUP.id}`;
const DRAIN_FAILURE = {
  step: 'DRAIN',
  message: 'Drain blocked.',
  occurredAt: '2026-01-01T00:10:00Z',
};

describe('clever k8s nodegroups get', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a cluster name and a node group failed on a drain, should reuse the cluster of the list and point to the force drain policy', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`, 200, [KUBERNETES_CLUSTER]);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, {
        ...KUBERNETES_NODE_GROUP,
        status: 'FAILED',
        failure: {
          ...DRAIN_FAILURE,
          operation: 'NODEGROUP_REDEPLOY',
          undrainedNodes: [{ nodeId: 'kubernetes-node_1', name: 'default-node0', outcome: 'EVICTION_BLOCKED' }],
        },
      });

      const result = await runClever(['k8s', 'nodegroups', 'get', KUBERNETES_CLUSTER.name, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────┬──────────────────────────────────────────────────┐
          │ (index) │ Values                                           │
          ├─────────┼──────────────────────────────────────────────────┤
          │ Name    │ 'default'                                        │
          │ ID      │ 'nodeGroup_00000000-0000-4000-8000-000000000710' │
          │ Status  │ 'FAILED'                                         │
          │ Flavor  │ '2XS'                                            │
          │ Nodes   │ '1/1'                                            │
          │ Created │ '2026-01-01 00:00'                               │
          │ Updated │ '2026-01-01 00:02'                               │
          └─────────┴──────────────────────────────────────────────────┘

          ✗ Last failure: Drain blocked (NODEGROUP_REDEPLOY, DRAIN, 2026-01-01T00:10:00Z)

          🚧 Nodes that would not drain (1)
          ┌───────────────┬────────────────────┬────────┐
          │ (index)       │ Outcome            │ Detail │
          ├───────────────┼────────────────────┼────────┤
          │ default-node0 │ 'EVICTION_BLOCKED' │ '-'    │
          └───────────────┴────────────────────┴────────┘

          To delete the nodes that would not drain anyway: clever k8s nodegroups update ${KUBERNETES_CLUSTER.id} ${KUBERNETES_NODE_GROUP.id} --drain-policy force
        `,
      });
      // The cluster found by its name in the list is enough: no second resolution, no GET of the cluster
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: `/v4/kubernetes/organisations/${USER_SELF.id}/clusters` },
        { method: 'GET', path: NODE_GROUP_PATH },
      ]);
    });

    it('with a node group failed on a drain in a failed cluster, should point to the resume of the cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODE_GROUP_PATH, 200, {
        ...KUBERNETES_NODE_GROUP,
        status: 'FAILED',
        failure: {
          ...DRAIN_FAILURE,
          operation: 'NODEGROUP_REDEPLOY',
          undrainedNodes: [{ nodeId: 'kubernetes-node_1', name: 'default-node0', outcome: 'EVICTION_BLOCKED' }],
        },
      });
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'FAILED',
        failure: { ...DRAIN_FAILURE, operation: 'CLUSTER_REDEPLOY' },
      });

      const result = await runClever(['k8s', 'nodegroups', 'get', KUBERNETES_CLUSTER.id, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────┬──────────────────────────────────────────────────┐
          │ (index) │ Values                                           │
          ├─────────┼──────────────────────────────────────────────────┤
          │ Name    │ 'default'                                        │
          │ ID      │ 'nodeGroup_00000000-0000-4000-8000-000000000710' │
          │ Status  │ 'FAILED'                                         │
          │ Flavor  │ '2XS'                                            │
          │ Nodes   │ '1/1'                                            │
          │ Created │ '2026-01-01 00:00'                               │
          │ Updated │ '2026-01-01 00:02'                               │
          └─────────┴──────────────────────────────────────────────────┘

          ✗ Last failure: Drain blocked (NODEGROUP_REDEPLOY, DRAIN, 2026-01-01T00:10:00Z)

          🚧 Nodes that would not drain (1)
          ┌───────────────┬────────────────────┬────────┐
          │ (index)       │ Outcome            │ Detail │
          ├───────────────┼────────────────────┼────────┤
          │ default-node0 │ 'EVICTION_BLOCKED' │ '-'    │
          └───────────────┴────────────────────┴────────┘

          Its cluster is FAILED. To retry the operation that failed and delete the nodes that would not drain anyway: clever k8s resume ${KUBERNETES_CLUSTER.id} --drain-policy force
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODE_GROUP_PATH },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });
});
