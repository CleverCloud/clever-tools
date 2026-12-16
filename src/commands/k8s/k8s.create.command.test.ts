import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const OWNER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}`;

describe('clever k8s create', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('HTTP errors', () => {
    it('with a flavor and a replication factor, should send them as given, without reading the product', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 400, {
        code: 'clever.kubernetes.invalid-topology',
        message: 'Flavor XS is not allowed for ALL_IN_ONE. Allowed: S, M, L, XL',
      });

      const result = await runClever(['k8s', 'create', 'my-cluster', '--flavor', 'xs', '--replication-factor', '1']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Flavor XS is not allowed for ALL_IN_ONE. Allowed: S, M, L, XL',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'POST',
          path: `${OWNER_PATH}/clusters`,
          body: { name: 'my-cluster', topologyConfig: { topology: 'ALL_IN_ONE', flavor: 'XS', replicationFactor: 1 } },
        },
      ]);
    });
  });
});
