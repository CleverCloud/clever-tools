import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`;

describe('clever k8s list', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with clusters, should print their name, status, version and topology, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [
        KUBERNETES_CLUSTER,
        {
          ...KUBERNETES_CLUSTER,
          id: 'kubernetes_00000000-0000-4000-8000-000000000701',
          name: 'other-cluster',
          status: 'DEPLOYING',
          topologyConfig: { topology: 'DEDICATED_COMPUTE', replicationFactor: 3, flavor: 'M' },
        },
      ]);

      const result = await runClever(['k8s', 'list']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────────────────────────────────────────────┬─────────────────┬─────────────┬─────────┬─────────────────────┐
          │ (index)                                         │ Name            │ Status      │ Version │ Topology            │
          ├─────────────────────────────────────────────────┼─────────────────┼─────────────┼─────────┼─────────────────────┤
          │ kubernetes_00000000-0000-4000-8000-000000000700 │ 'my-cluster'    │ 'ACTIVE'    │ '1.36'  │ 'ALL_IN_ONE'        │
          │ kubernetes_00000000-0000-4000-8000-000000000701 │ 'other-cluster' │ 'DEPLOYING' │ '1.36'  │ 'DEDICATED_COMPUTE' │
          └─────────────────────────────────────────────────┴─────────────────┴─────────────┴─────────┴─────────────────────┘
        `,
      });
    });
  });
});
