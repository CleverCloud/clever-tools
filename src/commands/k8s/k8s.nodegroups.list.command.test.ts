import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const NODE_GROUPS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/node-groups`;

describe('clever k8s nodegroups list', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a cluster name and no node group, should say how to create one on this cluster, by its ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`, 200, [KUBERNETES_CLUSTER]);
      await apiMock.respond('GET', NODE_GROUPS_PATH, 200, []);

      const result = await runClever(['k8s', 'nodegroups', 'list', KUBERNETES_CLUSTER.name]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🔎 No node group found, create one with clever k8s nodegroups create ${KUBERNETES_CLUSTER.id} <nodegroup-name> <flavor:count>`,
      });
    });
  });
});
