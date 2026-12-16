import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`;
const CLUSTER_PATH = `${CLUSTERS_PATH}/${KUBERNETES_CLUSTER.id}`;

const CLUSTER = {
  id: 'kubernetes_00000000-0000-4000-8000-000000000600',
  name: 'my-cluster',
  status: 'ACTIVE',
  version: '1.35',
  topologyConfig: { topology: 'ALL_IN_ONE', flavor: 'S', replicationFactor: 1 },
  features: { autoscalingEnabled: true, csi: false },
  tags: ['test', 'csi'],
  description: 'Persistent storage regression test',
  storageUsageBytes: 1024 ** 3,
};

describe('clever k8s get', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with persistent storage not installed, should print it as disabled in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${CLUSTER.id}`, 200, CLUSTER);

      const result = await runClever(['k8s', 'get', CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬───────────────────────────────────────────────────┐
          │ (index)                │ Values                                            │
          ├────────────────────────┼───────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                      │
          │ ID                     │ '${CLUSTER.id}' │
          │ Status                 │ 'ACTIVE'                                          │
          │ Version                │ '1.35'                                            │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                            │
          │ Autoscaling            │ 'enabled'                                         │
          │ Node auto-provisioning │ 'disabled'                                        │
          │ Persistent storage     │ 'disabled'                                        │
          │ Tags                   │ '"test", "csi"'                                   │
          │ Description            │ 'Persistent storage regression test'              │
          │ Storage                │ '1 GB'                                            │
          └────────────────────────┴───────────────────────────────────────────────────┘

          Once ACTIVE, get the kubeconfig with clever k8s get-kubeconfig ${CLUSTER.id}
        `,
      });
    });

    it('with persistent storage installed, should print it as enabled in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${CLUSTER.id}`, 200, {
        ...CLUSTER,
        features: { autoscalingEnabled: true, csi: true },
      });

      const result = await runClever(['k8s', 'get', CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬───────────────────────────────────────────────────┐
          │ (index)                │ Values                                            │
          ├────────────────────────┼───────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                      │
          │ ID                     │ '${CLUSTER.id}' │
          │ Status                 │ 'ACTIVE'                                          │
          │ Version                │ '1.35'                                            │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                            │
          │ Autoscaling            │ 'enabled'                                         │
          │ Node auto-provisioning │ 'disabled'                                        │
          │ Persistent storage     │ 'enabled'                                         │
          │ Tags                   │ '"test", "csi"'                                   │
          │ Description            │ 'Persistent storage regression test'              │
          │ Storage                │ '1 GB'                                            │
          └────────────────────────┴───────────────────────────────────────────────────┘

          Once ACTIVE, get the kubeconfig with clever k8s get-kubeconfig ${CLUSTER.id}
        `,
      });
    });

    it('with persistent storage not installed, should print the cluster as returned by the API in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${CLUSTER.id}`, 200, CLUSTER);

      const result = await runClever(['k8s', 'get', CLUSTER.id, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: {
          id: CLUSTER.id,
          name: 'my-cluster',
          status: 'ACTIVE',
          version: '1.35',
          topologyConfig: { topology: 'ALL_IN_ONE', flavor: 'S', replicationFactor: 1 },
          features: { autoscalingEnabled: true, csi: false },
          tags: ['test', 'csi'],
          description: 'Persistent storage regression test',
          storageUsageBytes: 1073741824,
        },
      });
    });

    it('with a cluster name, should resolve it among the clusters that are not deleted', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [
        { ...KUBERNETES_CLUSTER, id: 'kubernetes_00000000-0000-4000-8000-000000000701', status: 'DELETED' },
        KUBERNETES_CLUSTER,
      ]);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'get', 'my-cluster', '--format', 'json']);

      assertCleverResult(result, { exitCode: 0, stdoutJson: KUBERNETES_CLUSTER });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTERS_PATH },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with an unknown cluster name, should fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTERS_PATH, 200, [KUBERNETES_CLUSTER]);

      const result = await runClever(['k8s', 'get', 'other-cluster']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] No Kubernetes cluster other-cluster in your personal space, list them with clever k8s list',
      });
    });
  });

  describe('HTTP errors', () => {
    it('with an unknown cluster ID, should fail with a message naming the ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // The API answers 404 with no body
      await apiMock.respond('GET', CLUSTER_PATH, 404);

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] No Kubernetes cluster ${KUBERNETES_CLUSTER.id} in your personal space, list them with clever k8s list`,
      });
    });

    it('with a 404 whose JSON body has no message, should fail with a message naming the ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 404, {});

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] No Kubernetes cluster ${KUBERNETES_CLUSTER.id} in your personal space, list them with clever k8s list`,
      });
    });

    it('with a 404 that carries a message, should print the message of the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 404, {
        code: 'clever.core.not-found',
        context: { kind: 'zone' },
        error: 'The zone of this cluster no longer exists',
        requestId: '00000000-0000-4000-8000-000000000999',
      });

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] The zone of this cluster no longer exists',
      });
    });
  });
});
