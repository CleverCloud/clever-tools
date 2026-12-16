import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_VERSION_CHECK } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;
const VERSION_PATH = `${CLUSTER_PATH}/version`;

describe('clever k8s version check', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --format json, should print the versions without getting the cluster', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${VERSION_PATH}/check`, 200, KUBERNETES_VERSION_CHECK);

      const result = await runClever(['k8s', 'version', 'check', KUBERNETES_CLUSTER.id, '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: KUBERNETES_VERSION_CHECK });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: `${VERSION_PATH}/check` },
      ]);
    });
  });
});
