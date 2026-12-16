import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const NODES_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/node-groups/${KUBERNETES_NODE_GROUP.id}/nodes`;

describe('clever k8s nodegroups nodes', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with no --status, should list the nodes the API returns by default, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODES_PATH, 200, [KUBERNETES_NODE]);

      const result = await runClever(['k8s', 'nodegroups', 'nodes', KUBERNETES_CLUSTER.id, KUBERNETES_NODE_GROUP.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌──────────────────────────────────────────────────────┬─────────────────┬─────────┬────────┬─────────┬────────────────────┐
          │ (index)                                              │ Name            │ Status  │ Flavor │ Version │ Created            │
          ├──────────────────────────────────────────────────────┼─────────────────┼─────────┼────────┼─────────┼────────────────────┤
          │ kubernetes-node_00000000-0000-4000-8000-000000000720 │ 'default-node0' │ 'READY' │ '2XS'  │ '1.36'  │ '2026-01-01 00:01' │
          └──────────────────────────────────────────────────────┴─────────────────┴─────────┴────────┴─────────┴────────────────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODES_PATH },
      ]);
    });

    it('with --status, should list the nodes with this status, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', NODES_PATH, 200, []);

      const result = await runClever([
        'k8s',
        'nodegroups',
        'nodes',
        KUBERNETES_CLUSTER.id,
        KUBERNETES_NODE_GROUP.id,
        '--status',
        'deleted',
        '--format',
        'json',
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [] });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: NODES_PATH, query: { status: 'DELETED' } },
      ]);
    });
  });
});
