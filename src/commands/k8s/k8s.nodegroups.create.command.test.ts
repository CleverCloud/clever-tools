import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE_GROUP } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const OWNER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}`;
const NODE_GROUPS_PATH = `${OWNER_PATH}/clusters/${KUBERNETES_CLUSTER.id}/node-groups`;

describe('clever k8s nodegroups create', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with labels and taints, should create the node group with them', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('POST', NODE_GROUPS_PATH, 200, {
        ...KUBERNETES_NODE_GROUP,
        name: 'backend.workers',
        flavor: 'XS',
        currentNodeCount: 0,
        targetNodeCount: 2,
        status: 'PENDING',
      });

      const result = await runClever([
        'k8s',
        'nodegroups',
        'create',
        KUBERNETES_CLUSTER.id,
        'backend.workers',
        'xs:2',
        '--label',
        'tier=backend',
        '--label',
        'app.kubernetes.io/part-of=shop',
        '--taint',
        'dedicated=backend:NoSchedule',
        '--taint',
        'spot:PreferNoSchedule',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🚀 Node group backend.workers (${KUBERNETES_NODE_GROUP.id}) is being deployed, follow it with clever k8s nodegroups get ${KUBERNETES_CLUSTER.id} ${KUBERNETES_NODE_GROUP.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'POST',
          path: NODE_GROUPS_PATH,
          body: {
            name: 'backend.workers',
            flavor: 'XS',
            targetNodeCount: 2,
            labels: { tier: 'backend', 'app.kubernetes.io/part-of': 'shop' },
            taints: [
              { key: 'dedicated', value: 'backend', effect: 'NoSchedule' },
              { key: 'spot', effect: 'PreferNoSchedule' },
            ],
          },
        },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with a taint that has no effect, should fail with a usage error', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever([
        'k8s',
        'nodegroups',
        'create',
        KUBERNETES_CLUSTER.id,
        'workers',
        'XS:1',
        '--taint',
        'dedicated=backend',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'taint: Invalid taint "dedicated=backend", expected format: <key>[=<value>]:<effect>',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });
});
