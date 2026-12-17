import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_EVENTS, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const EVENTS_PATH = `${CLUSTER_PATH}/events`;
const NODE_GROUPS_PATH = `${CLUSTER_PATH}/node-groups`;

describe('clever k8s activity', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with an event of each kind, should print them in a table with the node group names, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', EVENTS_PATH, 200, KUBERNETES_EVENTS);
      await apiMock.respond('GET', NODE_GROUPS_PATH, 200, [KUBERNETES_NODE_GROUP]);

      const result = await runClever(['k8s', 'activity', KUBERNETES_CLUSTER.id, '--limit', '4']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────┬────────────────────────┬──────────────┬───────────────────────────────────────────┬──────────┬────────┐
          │ (index) │ Date                   │ Event        │ Subject                                   │ Status   │ Detail │
          ├─────────┼────────────────────────┼──────────────┼───────────────────────────────────────────┼──────────┼────────┤
          │ 0       │ '2026-01-01 00:02:21Z' │ 'Node'       │ 'default-node0 (2XS, node group default)' │ 'READY'  │ '-'    │
          │ 1       │ '2026-01-01 00:01:34Z' │ 'Cluster'    │ '-'                                       │ 'ACTIVE' │ '-'    │
          │ 2       │ '2026-01-01 00:01:34Z' │ 'PLUGIN'     │ 'CEPH_CSI 3.16.0'                         │ 'ACTIVE' │ '-'    │
          │ 3       │ '2026-01-01 00:01:00Z' │ 'NODE_GROUP' │ 'default'                                 │ 'ACTIVE' │ '-'    │
          └─────────┴────────────────────────┴──────────────┴───────────────────────────────────────────┴──────────┴────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: EVENTS_PATH, query: { limit: '4' } },
        { method: 'GET', path: NODE_GROUPS_PATH },
        { method: 'GET', path: NODE_GROUPS_PATH, query: { status: 'DELETED' } },
      ]);
    });

    it('with no event, should say so, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', EVENTS_PATH, 200, []);

      const result = await runClever(['k8s', 'activity', KUBERNETES_CLUSTER.id, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: [] });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: EVENTS_PATH, query: { limit: '50' } },
      ]);
    });
  });
});
