import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const CLUSTER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}`;

describe('clever k8s update', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --max-cpu only, should send the CPU ceiling only, to keep the RAM one', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, {
        ...KUBERNETES_CLUSTER,
        quota: { maxCpuCores: 25, maxRamGb: 30 },
      });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--max-cpu', '25']);

      assertCleverResult(result, { exitCode: 0, stdoutText: '✓ Cluster my-cluster updated' });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'PATCH', path: CLUSTER_PATH, body: { quota: { maxCpuCores: 25 } } },
      ]);
    });

    it('with --max-ram none and a description, should remove the RAM ceiling', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--max-ram',
        'none',
        '--description',
        '',
      ]);

      assertCleverResult(result, { exitCode: 0, stdoutText: '✓ Cluster my-cluster updated' });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'PATCH', path: CLUSTER_PATH, body: { description: '', quota: { maxRamGb: null } } },
      ]);
    });

    it('with --enable-node-autoprovisioning, should enable it and name the default NodePool', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'RECONCILING' });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--enable-node-autoprovisioning']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Cluster my-cluster is being updated with node auto-provisioning, default NodePool clever-general-purpose, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'PATCH', path: CLUSTER_PATH, body: { features: { nodeAutoprovisioning: true } } },
      ]);
    });

    it('with --enable-node-autoprovisioning on a cluster where it is already enabled, should not name the default NodePool', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // Nothing to install: the API answers with the cluster as it is, and seeds no NodePool
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--enable-node-autoprovisioning']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Cluster my-cluster is being updated, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
    });

    it('with --disable-node-autoprovisioning and --yes, should unset both flags', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'RECONCILING' });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--disable-node-autoprovisioning',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Cluster my-cluster is being updated, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'PATCH',
          path: CLUSTER_PATH,
          body: { features: { nodeAutoprovisioning: false, autoscalingEnabled: null } },
        },
      ]);
    });

    it('with --topology, --flavor and --yes, should change the control plane', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'UPDATING' });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--topology',
        'dedicated_compute',
        '--flavor',
        'm',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Cluster my-cluster is being updated, follow it with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'PATCH',
          path: CLUSTER_PATH,
          body: { topologyConfig: { topology: 'DEDICATED_COMPUTE', flavor: 'M' } },
        },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with no update, should fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] No update specified. Provide at least one of --name, --description, --enable-node-autoprovisioning, --disable-node-autoprovisioning, --enable-persistent-storage, --disable-persistent-storage, --topology, --flavor, --replication-factor, --max-cpu, --max-ram',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with --enable-persistent-storage and --disable-persistent-storage, should fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--enable-persistent-storage',
        '--disable-persistent-storage',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] --enable-persistent-storage and --disable-persistent-storage are mutually exclusive',
      });
    });

    it('with --enable-node-autoprovisioning and --disable-node-autoprovisioning, should fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--enable-node-autoprovisioning',
        '--disable-node-autoprovisioning',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] --enable-node-autoprovisioning and --disable-node-autoprovisioning are mutually exclusive',
      });
    });

    it('with a ceiling that is not a number, should fail with a usage error', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--max-cpu', 'lots']);

      assertCleverResult(result, { exitCode: 1, usageError: 'max-cpu: Must be a whole number of vCPUs or "none"' });
    });
  });

  describe('Environment errors', () => {
    it('with --disable-node-autoprovisioning, without --yes and without a terminal, should print the warning and fail without updating', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, KUBERNETES_CLUSTER);

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--disable-node-autoprovisioning']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText:
          '⚠️  Disabling node auto-provisioning uninstalls Karpenter and deletes every NodePool, NodeOverlay and CleverNodeClass of the cluster, yours included. It is refused while nodes Karpenter provisioned are left.',
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });
  });

  describe('HTTP errors', () => {
    it('with an unknown cluster and a change to confirm, should fail before the warnings and the question', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      // The API answers 404 with no body
      await apiMock.respond('GET', CLUSTER_PATH, 404);

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--disable-node-autoprovisioning']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '',
        stderrText: `[ERROR] No Kubernetes cluster ${KUBERNETES_CLUSTER.id} in your personal space, list them with clever k8s list`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });

    it('with --disable-node-autoprovisioning while Karpenter still runs nodes, should print the refusal of the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 409, {
        code: 'clever.kubernetes.cluster-features-conflict',
        message: `Cluster ${KUBERNETES_CLUSTER.id} still runs nodes Karpenter provisioned (NodeClaims). Let Karpenter remove them, by deleting the workloads they run or the NodePools that provisioned them, then retry. Disabling the feature deletes every NodePool, NodeOverlay and CleverNodeClass left on the cluster, including the clever-general-purpose NodePool and the clever-general-purpose CleverNodeClass it created.`,
      });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--disable-node-autoprovisioning',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cluster ${KUBERNETES_CLUSTER.id} still runs nodes Karpenter provisioned (NodeClaims). Let Karpenter remove them, by deleting the workloads they run or the NodePools that provisioned them, then retry. Disabling the feature deletes every NodePool, NodeOverlay and CleverNodeClass left on the cluster, including the clever-general-purpose NodePool and the clever-general-purpose CleverNodeClass it created.`,
      });
    });

    it('with a control plane change and a feature change, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 400, {
        code: 'clever.core.bad-request',
        message: '`features` and `topologyConfig` cannot be changed in one request: send them one after the other',
      });

      const result = await runClever([
        'k8s',
        'update',
        KUBERNETES_CLUSTER.id,
        '--topology',
        'dedicated_compute',
        '--enable-persistent-storage',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] `features` and `topologyConfig` cannot be changed in one request: send them one after the other',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        {
          method: 'PATCH',
          path: CLUSTER_PATH,
          body: { features: { csi: true }, topologyConfig: { topology: 'DEDICATED_COMPUTE' } },
        },
      ]);
    });
  });

  describe('Blocking API state', () => {
    it('with a cluster being deleted and a change to confirm, should fail before the warnings and the question', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', CLUSTER_PATH, 200, { ...KUBERNETES_CLUSTER, status: 'DELETING' });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--disable-node-autoprovisioning']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '',
        stderrText: `[ERROR] Kubernetes cluster ${KUBERNETES_CLUSTER.name} (${KUBERNETES_CLUSTER.id}) is being deleted: it cannot be updated`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: CLUSTER_PATH },
      ]);
    });

    it('with a cluster that is not active, should print why the features cannot change', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('PATCH', CLUSTER_PATH, 412, {
        code: 'clever.kubernetes.cluster-features-locked',
        message: `Cannot change features [CSI] while cluster ${KUBERNETES_CLUSTER.id} is Updating, please retry once it is active`,
      });

      const result = await runClever(['k8s', 'update', KUBERNETES_CLUSTER.id, '--enable-persistent-storage']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Cannot change features [CSI] while cluster ${KUBERNETES_CLUSTER.id} is Updating, please retry once it is active`,
      });
    });
  });
});
