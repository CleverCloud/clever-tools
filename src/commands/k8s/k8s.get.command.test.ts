import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_NODE_GROUP, KUBERNETES_ZONE } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTERS_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`;
const CLUSTER_PATH = `${CLUSTERS_PATH}/${KUBERNETES_CLUSTER.id}`;
const ZONES_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/zones`;

describe('clever k8s get', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with an active cluster, should print its overview and how to get its kubeconfig, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        features: { csi: true, registries: null, autoscalingEnabled: true, nodeAutoprovisioning: false },
      });
      await apiMock.respond('GET', ZONES_PATH, 200, [KUBERNETES_ZONE]);

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬─────────────────────────────────────────────────────────────────────────────────────┐
          │ (index)                │ Values                                                                              │
          ├────────────────────────┼─────────────────────────────────────────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                                                        │
          │ ID                     │ 'kubernetes_00000000-0000-4000-8000-000000000700'                                   │
          │ Status                 │ 'ACTIVE'                                                                            │
          │ Version                │ '1.36'                                                                              │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                                                              │
          │ Node auto-provisioning │ 'enabled'                                                                           │
          │ Persistent storage     │ 'enabled'                                                                           │
          │ API server             │ 'https://kubernetes-00000000-0000-4000-8000-000000000700.services.clever-cloud.com' │
          │ Zone                   │ 'par (00000000-0000-4000-8000-000000000790)'                                        │
          │ Network Group          │ 'ng_00000000-0000-4000-8000-000000000800'                                           │
          │ Max vCPUs              │ 20                                                                                  │
          │ Max RAM                │ '30 GB'                                                                             │
          │ Tags                   │ '"env:prod", "team:platform"'                                                       │
          └────────────────────────┴─────────────────────────────────────────────────────────────────────────────────────┘

          🧮 Node groups (1)
          ┌────────────────────────────────────────────────┬───────────┬─────────┬────────┬───────┐
          │ (index)                                        │ Name      │ Status  │ Flavor │ Nodes │
          ├────────────────────────────────────────────────┼───────────┼─────────┼────────┼───────┤
          │ nodeGroup_00000000-0000-4000-8000-000000000710 │ 'default' │ 'READY' │ '2XS'  │ '1/1' │
          └────────────────────────────────────────────────┴───────────┴─────────┴────────┴───────┘

          Get the kubeconfig with clever k8s get-kubeconfig kubernetes_00000000-0000-4000-8000-000000000700
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
        { method: 'GET', path: ZONES_PATH },
      ]);
    });

    it('with a cluster failed on a drain and a zone the organisation no longer lists, should print the failures, how to resume it and the zone ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'FAILED',
        quota: { maxCpuCores: null, maxRamGb: null },
        nodeGroups: [
          {
            ...KUBERNETES_NODE_GROUP,
            status: 'FAILED',
            failure: {
              operation: 'NODEGROUP_REDEPLOY',
              step: 'DRAIN',
              message: 'Drain blocked.',
              occurredAt: '2026-01-01T00:00:10Z',
              undrainedNodes: [{ nodeId: 'kubernetes-node_1', name: 'default-node0', outcome: 'EVICTION_BLOCKED' }],
            },
          },
        ],
        failure: {
          operation: 'CLUSTER_REDEPLOY',
          step: 'DRAIN',
          message: 'Drain blocked.',
          occurredAt: '2026-01-01T00:00:10Z',
        },
      });
      await apiMock.respond('GET', ZONES_PATH, 200, []);

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬─────────────────────────────────────────────────────────────────────────────────────┐
          │ (index)                │ Values                                                                              │
          ├────────────────────────┼─────────────────────────────────────────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                                                        │
          │ ID                     │ 'kubernetes_00000000-0000-4000-8000-000000000700'                                   │
          │ Status                 │ 'FAILED'                                                                            │
          │ Version                │ '1.36'                                                                              │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                                                              │
          │ Node auto-provisioning │ 'disabled'                                                                          │
          │ Persistent storage     │ 'disabled'                                                                          │
          │ API server             │ 'https://kubernetes-00000000-0000-4000-8000-000000000700.services.clever-cloud.com' │
          │ Zone                   │ '00000000-0000-4000-8000-000000000790'                                              │
          │ Network Group          │ 'ng_00000000-0000-4000-8000-000000000800'                                           │
          │ Max vCPUs              │ 'none'                                                                              │
          │ Max RAM                │ 'none'                                                                              │
          │ Tags                   │ '"env:prod", "team:platform"'                                                       │
          └────────────────────────┴─────────────────────────────────────────────────────────────────────────────────────┘

          ✗ Last failure: Drain blocked (CLUSTER_REDEPLOY, DRAIN, 2026-01-01T00:00:10Z)
          To retry the operation that failed and delete the nodes that would not drain anyway: clever k8s resume kubernetes_00000000-0000-4000-8000-000000000700 --drain-policy force

          🧮 Node groups (1)
          ┌────────────────────────────────────────────────┬───────────┬──────────┬────────┬───────┐
          │ (index)                                        │ Name      │ Status   │ Flavor │ Nodes │
          ├────────────────────────────────────────────────┼───────────┼──────────┼────────┼───────┤
          │ nodeGroup_00000000-0000-4000-8000-000000000710 │ 'default' │ 'FAILED' │ '2XS'  │ '1/1' │
          └────────────────────────────────────────────────┴───────────┴──────────┴────────┴───────┘
          ✗ Node group default failed: Drain blocked (NODEGROUP_REDEPLOY, DRAIN). These nodes would not drain: default-node0. Its cluster is FAILED, which comes first.

          Get the kubeconfig with clever k8s get-kubeconfig kubernetes_00000000-0000-4000-8000-000000000700
        `,
      });
    });

    it('with a reconciling cluster and persistent storage turned off, should flag node auto-provisioning as moving, print storage as disabled and its usage in GB', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // The API reports a feature as installed, not as requested: right after an activation, it still reads false
      await apiMock.respond('GET', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'RECONCILING',
        features: { csi: false, registries: null, nodeAutoprovisioning: false },
        nodeGroups: [],
        tags: [],
        description: 'Persistent storage regression test',
        storageUsageBytes: 1500 * 1000 ** 2,
      });
      await apiMock.respond('GET', ZONES_PATH, 200, [KUBERNETES_ZONE]);

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬─────────────────────────────────────────────────────────────────────────────────────┐
          │ (index)                │ Values                                                                              │
          ├────────────────────────┼─────────────────────────────────────────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                                                        │
          │ ID                     │ 'kubernetes_00000000-0000-4000-8000-000000000700'                                   │
          │ Status                 │ 'RECONCILING'                                                                       │
          │ Version                │ '1.36'                                                                              │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                                                              │
          │ Node auto-provisioning │ 'disabled (cluster reconciling)'                                                    │
          │ Persistent storage     │ 'disabled'                                                                          │
          │ API server             │ 'https://kubernetes-00000000-0000-4000-8000-000000000700.services.clever-cloud.com' │
          │ Zone                   │ 'par (00000000-0000-4000-8000-000000000790)'                                        │
          │ Network Group          │ 'ng_00000000-0000-4000-8000-000000000800'                                           │
          │ Max vCPUs              │ 20                                                                                  │
          │ Max RAM                │ '30 GB'                                                                             │
          │ Description            │ 'Persistent storage regression test'                                                │
          │ Storage                │ '1.5 GB'                                                                            │
          └────────────────────────┴─────────────────────────────────────────────────────────────────────────────────────┘

          Get the kubeconfig with clever k8s get-kubeconfig kubernetes_00000000-0000-4000-8000-000000000700
        `,
      });
    });

    it('with a failed cluster and no recorded failure, should print how to resume it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'FAILED', nodeGroups: [] });
      await apiMock.respond('GET', ZONES_PATH, 200, [KUBERNETES_ZONE]);

      const result = await runClever(['k8s', 'get', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌────────────────────────┬─────────────────────────────────────────────────────────────────────────────────────┐
          │ (index)                │ Values                                                                              │
          ├────────────────────────┼─────────────────────────────────────────────────────────────────────────────────────┤
          │ Name                   │ 'my-cluster'                                                                        │
          │ ID                     │ 'kubernetes_00000000-0000-4000-8000-000000000700'                                   │
          │ Status                 │ 'FAILED'                                                                            │
          │ Version                │ '1.36'                                                                              │
          │ Topology               │ 'ALL_IN_ONE (S, rf=1)'                                                              │
          │ Node auto-provisioning │ 'disabled'                                                                          │
          │ Persistent storage     │ 'disabled'                                                                          │
          │ API server             │ 'https://kubernetes-00000000-0000-4000-8000-000000000700.services.clever-cloud.com' │
          │ Zone                   │ 'par (00000000-0000-4000-8000-000000000790)'                                        │
          │ Network Group          │ 'ng_00000000-0000-4000-8000-000000000800'                                           │
          │ Max vCPUs              │ 20                                                                                  │
          │ Max RAM                │ '30 GB'                                                                             │
          │ Tags                   │ '"env:prod", "team:platform"'                                                       │
          └────────────────────────┴─────────────────────────────────────────────────────────────────────────────────────┘

          To retry the operation that failed: clever k8s resume kubernetes_00000000-0000-4000-8000-000000000700

          Get the kubeconfig with clever k8s get-kubeconfig kubernetes_00000000-0000-4000-8000-000000000700
        `,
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
