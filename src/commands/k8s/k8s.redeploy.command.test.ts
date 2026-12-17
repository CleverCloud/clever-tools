import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`;
const CLUSTER_PATH = `${CLUSTERS_PATH}/${KUBERNETES_CLUSTER.id}`;
const DISPLAY = `my-cluster (${KUBERNETES_CLUSTER.id})`;
const WARNING =
  '⚠️  Every machine of the cluster is replaced: the control plane, then each worker node, one at a time; their pods move to the new nodes. The API server is unreachable for a few seconds, and the pods running on the control plane restart.';

describe('clever k8s redeploy', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --yes and --drain-policy force, should redeploy the cluster with that policy', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);
      await apiMock.respond('POST', `${CLUSTER_PATH}/redeploy`, 200, { ...KUBERNETES_CLUSTER, status: 'REDEPLOYING' });

      const result = await runClever(['k8s', 'redeploy', KUBERNETES_CLUSTER.id, '--drain-policy', 'force', '--yes']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Kubernetes cluster ${DISPLAY} is being redeployed, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'POST', path: `${CLUSTER_PATH}/redeploy`, body: { drainPolicy: 'FORCE' } },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('without --yes and without a terminal, should print the warning and fail without redeploying', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'redeploy', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: WARNING,
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'POST' }), []);
    });
  });

  describe('CLI errors on DEDICATED_COMPUTE', () => {
    it('without --yes and without a terminal, should warn without the ALL_IN_ONE caveat', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        topologyConfig: { topology: 'DEDICATED_COMPUTE', replicationFactor: 1, flavor: 'XS' },
      });

      const result = await runClever(['k8s', 'redeploy', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText:
          '⚠️  Every machine of the cluster is replaced: the control plane, then each worker node, one at a time; their pods move to the new nodes.',
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
    });
  });

  describe('HTTP errors', () => {
    it('with --watch and a redeploy that fails, should stop with the failure and how to resume', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // Found by name in the list, ACTIVE, then watched by ID, FAILED
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [KUBERNETES_CLUSTER]);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'FAILED',
        failure: {
          operation: 'CLUSTER_REDEPLOY',
          step: 'CONTROL_PLANE_DEPLOYMENT',
          message: 'VM did not start.',
          occurredAt: '2026-01-01T00:10:00Z',
        },
      });
      await apiMock.respond('POST', `${CLUSTER_PATH}/redeploy`, 200, { ...KUBERNETES_CLUSTER, status: 'REDEPLOYING' });

      const result = await runClever(['k8s', 'redeploy', 'my-cluster', '--watch', '--yes']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cluster ${DISPLAY} redeployment failed: VM did not start (CLUSTER_REDEPLOY, CONTROL_PLANE_DEPLOYMENT). To retry the operation that failed: clever k8s resume ${KUBERNETES_CLUSTER.id}`,
      });
    });
  });
});
