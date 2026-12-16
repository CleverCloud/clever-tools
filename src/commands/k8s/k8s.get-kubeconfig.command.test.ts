import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const KUBECONFIG_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/kubeconfig.yaml`;
// Flow style: the expected text of a test loses the indentation of its lines
const KUBECONFIG = `apiVersion: v1
kind: Config
clusters: [{ name: my-cluster, cluster: { server: 'https://kubernetes-apiserver_00000000-0000-4000-8000-000000000700.m.ng_00000000-0000-4000-8000-000000000800.cc-ng.cloud' } }]`;

describe('clever k8s get-kubeconfig', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --endpoint network-group, should ask for the kubeconfig of the Network Group address and print it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond({
        method: 'GET',
        path: KUBECONFIG_PATH,
        status: 200,
        headers: { 'content-type': 'application/yaml' },
        body: KUBECONFIG,
      });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--endpoint', 'network-group']);

      assertCleverResult(result, { exitCode: 0, stdoutText: KUBECONFIG });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: KUBECONFIG_PATH, query: { type: 'NETWORKGROUP' } },
      ]);
    });
  });

  describe('Blocking API state', () => {
    it('with the name of a cluster that just started to deploy, should fail with nothing on stdout and point to it by its ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`, 200, [KUBERNETES_CLUSTER]);
      await apiMock.respond('GET', KUBECONFIG_PATH, 412, {
        code: 'clever.kubernetes.kubeconfig-unavailable',
        message: `Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying`,
      });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying, check its status with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
    });
  });
});
