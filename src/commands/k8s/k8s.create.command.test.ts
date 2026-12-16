import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, KUBERNETES_PRODUCT, KUBERNETES_ZONE } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const OWNER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}`;
const PRODUCT_PATH = `/tenants/${USER_SELF.id}/kubernetes/product`;

describe('clever k8s create', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a zone, node auto-provisioning, ceilings and a node group, should create the cluster with them', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/zones`, 200, [KUBERNETES_ZONE]);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'DEPLOYING',
        // The response to a creation repeats the requested features
        features: { csi: false, registries: null, autoscalingEnabled: null, nodeAutoprovisioning: true },
      });

      const result = await runClever([
        'k8s',
        'create',
        'my-cluster',
        '--zone',
        'par',
        '--node-autoprovisioning',
        '--max-cpu',
        '20',
        '--nodegroup',
        '2xs:1',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          [WARN] The ALL_IN_ONE topology already schedules pods on the control plane VMs: an additional node group is usually unnecessary.
          🚀 Cluster my-cluster (${KUBERNETES_CLUSTER.id}) is being deployed with node auto-provisioning, default NodePool clever-general-purpose

          You can get its information with clever k8s get ${KUBERNETES_CLUSTER.id}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: `${OWNER_PATH}/zones` },
        { method: 'GET', path: PRODUCT_PATH, query: { zone: KUBERNETES_ZONE.id } },
        {
          method: 'POST',
          path: `${OWNER_PATH}/clusters`,
          body: {
            name: 'my-cluster',
            zoneId: KUBERNETES_ZONE.id,
            zone: 'par',
            features: { nodeAutoprovisioning: true },
            quota: { maxCpuCores: 20, maxRamGb: null },
            topologyConfig: { topology: 'ALL_IN_ONE', flavor: 'S', replicationFactor: 1 },
            nodeGroups: [{ name: 'default', flavor: '2XS', targetNodeCount: 1 }],
          },
        },
      ]);
    });

    it('with --format json, should print the new cluster as JSON', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      const created = { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' };
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, created);

      const result = await runClever([
        'k8s',
        'create',
        'my-cluster',
        '--topology',
        'dedicated_compute',
        '--flavor',
        'xs',
        '--replication-factor',
        '1',
        '--format',
        'json',
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutJson: created });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'POST',
          path: `${OWNER_PATH}/clusters`,
          body: {
            name: 'my-cluster',
            topologyConfig: { topology: 'DEDICATED_COMPUTE', flavor: 'XS', replicationFactor: 1 },
          },
        },
      ]);
    });

    it('with --watch and node auto-provisioning, should wait until the cluster is active and name the default NodePool', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' });
      await apiMock.respond('GET', `${OWNER_PATH}/clusters/${KUBERNETES_CLUSTER.id}`, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'create', 'my-cluster', '--node-autoprovisioning', '--watch']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ✓ Cluster my-cluster (${KUBERNETES_CLUSTER.id}) deployed successfully with node auto-provisioning, default NodePool clever-general-purpose

          You can get its information with clever k8s get ${KUBERNETES_CLUSTER.id}
        `,
      });
    });

    it('with --watch and a cluster deleted during the deployment, should stop watching and say so', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' });
      await apiMock.respond('GET', `${OWNER_PATH}/clusters/${KUBERNETES_CLUSTER.id}`, 200, {
        ...KUBERNETES_CLUSTER,
        status: 'DELETING',
      });

      const result = await runClever(['k8s', 'create', 'my-cluster', '--watch']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cluster my-cluster (${KUBERNETES_CLUSTER.id}) is being deleted, the watch stopped`,
      });
    });

    it('with a node group on DEDICATED_COMPUTE and the deprecated --yes, should not warn about the topology', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' });

      const result = await runClever([
        'k8s',
        'create',
        'my-cluster',
        '--topology',
        'dedicated_compute',
        '--flavor',
        'xs',
        '--replication-factor',
        '1',
        '--nodegroup',
        '2xs:1',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🚀 Cluster my-cluster (${KUBERNETES_CLUSTER.id}) is being deployed

          You can get its information with clever k8s get ${KUBERNETES_CLUSTER.id}
        `,
        stderrText: 'Warning: --yes is deprecated, k8s create no longer asks for a confirmation.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'POST',
          path: `${OWNER_PATH}/clusters`,
          body: {
            name: 'my-cluster',
            topologyConfig: { topology: 'DEDICATED_COMPUTE', flavor: 'XS', replicationFactor: 1 },
            nodeGroups: [{ name: 'default', flavor: '2XS', targetNodeCount: 1 }],
          },
        },
      ]);
    });

    it('with --format json and a node group on ALL_IN_ONE, should warn on stderr and print the new cluster as JSON', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      const created = { ...KUBERNETES_CLUSTER, status: 'DEPLOYING' };
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 200, created);

      const result = await runClever(['k8s', 'create', 'my-cluster', '--nodegroup', '2xs:1', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: created,
        stderrText:
          '[WARN] The ALL_IN_ONE topology already schedules pods on the control plane VMs: an additional node group is usually unnecessary.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: PRODUCT_PATH },
        {
          method: 'POST',
          path: `${OWNER_PATH}/clusters`,
          body: {
            name: 'my-cluster',
            topologyConfig: { topology: 'ALL_IN_ONE', flavor: 'S', replicationFactor: 1 },
            nodeGroups: [{ name: 'default', flavor: '2XS', targetNodeCount: 1 }],
          },
        },
      ]);
    });
  });

  describe('Blocking API state', () => {
    it('with a zone name the organisation has no zone by, should fail with the zones it has, without creating', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/zones`, 200, [KUBERNETES_ZONE]);

      const result = await runClever(['k8s', 'create', 'my-cluster', '--zone', 'rbx']);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] Unknown zone "rbx", available zones: par' });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'POST' }), []);
    });

    it('with a zone name shared by several zones, should fail with their IDs, without creating', async () => {
      const otherZoneId = '00000000-0000-4000-8000-000000000792';
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/zones`, 200, [
        KUBERNETES_ZONE,
        { ...KUBERNETES_ZONE, id: otherZoneId },
      ]);

      const result = await runClever(['k8s', 'create', 'my-cluster', '--zone', 'par']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Several zones are named "par", give the ID of one of them with --zone: ${KUBERNETES_ZONE.id}, ${otherZoneId}`,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'POST' }), []);
    });
  });

  describe('HTTP errors', () => {
    it('without a zone, in an organisation that must name one, should print the API error without creating', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 400, {
        code: 'clever.kubernetes.zone.required',
        context: {},
        error: 'Several zones are available to this organisation; name one with `zone`',
        requestId: '00000000-0000-4000-8000-000000000999',
      });

      const result = await runClever(['k8s', 'create', 'my-cluster']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Several zones are available to this organisation; name one with `zone`',
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'POST' }), []);
    });

    it('with a zone given by ID, should read the product of the zone without listing the zones', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 404, {
        code: 'clever.core.not-found',
        message: `Deployment profile for zone '${KUBERNETES_ZONE.id}' not found`,
      });

      const result = await runClever(['k8s', 'create', 'my-cluster', '--zone', KUBERNETES_ZONE.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Deployment profile for zone '${KUBERNETES_ZONE.id}' not found`,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'GET' }), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: PRODUCT_PATH, query: { zone: KUBERNETES_ZONE.id } },
      ]);
    });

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

  describe('Blocking API state', () => {
    it('with a quota exceeded, should fail with the reason', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', PRODUCT_PATH, 200, KUBERNETES_PRODUCT);
      await apiMock.respond('POST', `${OWNER_PATH}/clusters`, 412, {
        code: 'clever.core.quota-exceeded',
        message:
          'Quota exceeded: MillivCPU max: limit = 40000 | actual = 52000 | excess = 12000 | RAM max: limit = 40.0 GB | actual = 28.0 GB | excess = 0.0 GB',
      });

      const result = await runClever(['k8s', 'create', 'my-cluster']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] Quota exceeded: MillivCPU max: limit = 40000 | actual = 52000 | excess = 12000 | RAM max: limit = 40.0 GB | actual = 28.0 GB | excess = 0.0 GB',
      });
    });
  });
});
