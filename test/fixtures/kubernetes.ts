import type { ClientCertificate } from '../lib/crypto/client-certificate.ts';
import { USER_SELF } from './user.ts';

/** Raw failure of a cluster or a node group. */
export interface RawKubernetesFailure {
  operation: string;
  step: string | null;
  message: string;
  occurredAt: string;
}

/** Raw node group, as returned by `GET /v4/kubernetes/organisations/:ownerId/clusters/:clusterId/node-groups/:id`. */
export interface RawKubernetesNodeGroup {
  id: string;
  clusterId: string;
  name: string;
  description: string | null;
  tag: string | null;
  flavor: string;
  currentNodeCount: number;
  targetNodeCount: number;
  minNodeCount: number;
  maxNodeCount: number;
  taints: Array<{ key: string; value?: string | null; effect: string }>;
  labels: Record<string, string>;
  createdAt: string;
  updatedAt: string | null;
  status: string;
  autoscalingEnabled: boolean;
  failure?: RawKubernetesFailure | null;
}

/**
 * Kubernetes cluster as returned by `GET /v4/kubernetes/organisations/:ownerId/clusters/:clusterId`.
 * Its shape follows a real response of the API (2026-12).
 */
export interface RawKubernetesCluster {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  tags: Array<string>;
  status: string;
  creationDate: string;
  version: string;
  topologyConfig: { topology: string; replicationFactor: number; flavor: string };
  zoneId: string;
  locationId: string;
  deploymentProfileId: string | null;
  quota: { maxCpuCores: number | null; maxRamGb: number | null };
  features: {
    csi: boolean | null;
    registries: string | null;
    autoscalingEnabled: boolean | null;
    nodeAutoprovisioning: boolean | null;
  } | null;
  nodeGroups: Array<RawKubernetesNodeGroup>;
  loadBalancers: Array<unknown>;
  apiServerUrl: string | null;
  networkGroupId: string | null;
  storageUsageBytes: number | null;
  failure?: RawKubernetesFailure | null;
  waiting?: { dependency: string; step: string | null; since: string; attempts: number; nextAttemptAt: string | null };
}

const ZONE_PAR_ID = '00000000-0000-4000-8000-000000000790';

export const KUBERNETES_NODE_GROUP = {
  id: 'nodeGroup_00000000-0000-4000-8000-000000000710',
  clusterId: 'kubernetes_00000000-0000-4000-8000-000000000700',
  name: 'default',
  description: null,
  tag: null,
  flavor: '2XS',
  currentNodeCount: 1,
  targetNodeCount: 1,
  minNodeCount: 0,
  maxNodeCount: 256,
  taints: [],
  labels: {},
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:02:30Z',
  status: 'READY',
  autoscalingEnabled: false,
} satisfies RawKubernetesNodeGroup;

export const KUBERNETES_CLUSTER = {
  id: 'kubernetes_00000000-0000-4000-8000-000000000700',
  tenantId: USER_SELF.id,
  name: 'my-cluster',
  description: null,
  tags: ['env:prod', 'team:platform'],
  status: 'ACTIVE',
  creationDate: '2026-01-01T00:00:00Z',
  version: '1.36',
  topologyConfig: { topology: 'ALL_IN_ONE', replicationFactor: 1, flavor: 'S' },
  zoneId: ZONE_PAR_ID,
  locationId: ZONE_PAR_ID,
  deploymentProfileId: 'kubernetes_deployment_profile_00000000-0000-4000-8000-000000000791',
  quota: { maxCpuCores: 20, maxRamGb: 30 },
  features: { csi: false, registries: null, autoscalingEnabled: null, nodeAutoprovisioning: false },
  nodeGroups: [KUBERNETES_NODE_GROUP],
  loadBalancers: [],
  apiServerUrl: 'https://kubernetes-00000000-0000-4000-8000-000000000700.services.clever-cloud.com',
  networkGroupId: 'ng_00000000-0000-4000-8000-000000000800',
  storageUsageBytes: null,
} satisfies RawKubernetesCluster;

/** Base64 of the PEM of a certificate authority: opaque for the CLI. */
export const KUBERNETES_CA_DATA = 'LS0tLS1CRUdJTiBDRVJUSUZJQ0FURS0tLS0tCg==';

/**
 * Kubeconfig of a cluster, as returned by `GET …/clusters/:clusterId/kubeconfig.yaml`: the API creates a new client
 * certificate for each one.
 */
export function rawKubeconfig(cluster: RawKubernetesCluster, { certificate, key }: ClientCertificate): string {
  return `api-version: v1
kind: Config
clusters:
- name: ${cluster.id}
  cluster:
    certificate-authority-data: ${KUBERNETES_CA_DATA}
    server: ${cluster.apiServerUrl}
contexts:
- name: ${cluster.name}@${cluster.id}
  context:
    cluster: ${cluster.id}
    user: ${cluster.id}-admin
current-context: ${cluster.name}@${cluster.id}
preferences: {}
users:
- name: ${cluster.id}-admin
  user:
    client-certificate-data: ${Buffer.from(certificate).toString('base64')}
    client-key-data: ${Buffer.from(key).toString('base64')}
`;
}

/** Node of a node group, as listed by `GET …/node-groups/:id/nodes`. */
export const KUBERNETES_NODE = {
  id: 'kubernetes-node_00000000-0000-4000-8000-000000000720',
  nodeGroupId: KUBERNETES_NODE_GROUP.id,
  name: 'default-node0',
  status: 'READY',
  flavor: '2XS',
  kubernetesVersion: '1.36',
  createdAt: '2026-01-01T00:01:40Z',
};

/** Events of a cluster, newest first, as listed by `GET …/events`: one of each kind. */
export const KUBERNETES_EVENTS = [
  {
    event: 'NODE_LIFECYCLE',
    date: '2026-01-01T00:02:21.269086Z',
    status: 'READY',
    nodeId: KUBERNETES_NODE.id,
    nodeName: 'default-node0',
    nodeGroupId: KUBERNETES_NODE_GROUP.id,
    flavor: '2XS',
  },
  { event: 'CLUSTER_STATUS', date: '2026-01-01T00:01:34.988779Z', status: 'ACTIVE' },
  {
    event: 'CLUSTER_ITEM',
    date: '2026-01-01T00:01:34.461885Z',
    id: 'kubernetes-item_00000000-0000-4000-8000-000000000730',
    itemType: 'PLUGIN',
    status: 'ACTIVE',
    data: { type: 'PluginDataView', name: 'CEPH_CSI', version: '3.16.0' },
  },
  {
    event: 'CLUSTER_ITEM',
    date: '2026-01-01T00:01:00.000000Z',
    id: 'kubernetes-item_00000000-0000-4000-8000-000000000731',
    itemType: 'NODE_GROUP',
    status: 'ACTIVE',
    data: { type: 'NodeGroupDataView', id: KUBERNETES_NODE_GROUP.id },
  },
];

/** Kubernetes quota of an organisation, as returned by `GET /v4/kubernetes/organisations/:ownerId/quota`. */
export const KUBERNETES_QUOTA = {
  id: 'quota_00000000-0000-4000-8000-000000000740',
  tenantId: 'tenant_00000000-0000-4000-8000-000000000100',
  tags: [],
  quotas: [
    { type: 'MillivCPUMaxLimit', maximum: 40000 },
    { type: 'RamMaxUsage', information: { name: 'Information', number: 40.0, unit: 'GB', readable: '40.0 GB' } },
  ],
};

/** Usage items of an organisation, as listed by `GET /v4/kubernetes/organisations/:ownerId/usage`. */
export const KUBERNETES_USAGE = [
  {
    id: 'kubernetes-item_00000000-0000-4000-8000-000000000750',
    clusterId: KUBERNETES_CLUSTER.id,
    ownerId: USER_SELF.id,
    itemType: 'control_plane',
    cpuMillicores: 8000,
    ramBytes: 12000000000,
    createdAt: '2026-01-01T00:00:31Z',
    deactivatedAt: null,
  },
  {
    id: KUBERNETES_NODE_GROUP.id,
    clusterId: KUBERNETES_CLUSTER.id,
    ownerId: USER_SELF.id,
    itemType: 'node_group',
    cpuMillicores: 4000,
    ramBytes: 4000000000,
    createdAt: '2026-01-01T00:00:00Z',
    deactivatedAt: null,
  },
];

/** Kubernetes product of the platform, as returned by `GET /kubernetes/product`. */
export const KUBERNETES_PRODUCT = {
  flavors: [
    { name: '2XS', vcpus: 4, ramBytes: 4000000000 },
    { name: 'XS', vcpus: 6, ramBytes: 8000000000 },
    { name: 'S', vcpus: 8, ramBytes: 12000000000 },
    { name: 'M', vcpus: 10, ramBytes: 16000000000 },
    { name: 'L', vcpus: 12, ramBytes: 24000000000 },
    { name: 'XL', vcpus: 16, ramBytes: 32000000000 },
  ],
  topologies: [
    {
      topology: 'ALL_IN_ONE',
      replicationFactor: { min: 1, max: 5 },
      priceReferences: {
        vcpus: 'kubernetes.control-plane.all-in-one.vcpu',
        ramBytes: 'kubernetes.control-plane.all-in-one.ram',
      },
      availableFlavors: ['S', 'M', 'L', 'XL'],
    },
    {
      topology: 'DEDICATED_COMPUTE',
      replicationFactor: { min: 1, max: 5 },
      priceReferences: {
        vcpus: 'kubernetes.control-plane.business.vcpu',
        ramBytes: 'kubernetes.control-plane.business.ram',
      },
      availableFlavors: ['XS', 'S', 'M', 'L', 'XL'],
    },
  ],
  nodeGroups: {
    nodeCount: { min: 0, max: 256 },
    priceReferences: { vcpus: 'kubernetes.node.vcpu', ramBytes: 'kubernetes.node.ram' },
    availableFlavors: ['2XS', 'XS', 'S', 'M', 'L', 'XL'],
  },
  versions: { available: ['1.37', '1.36', '1.35', '1.34'], default: '1.36' },
};

/**
 * Versions of a cluster, as returned by `GET …/version/check`. With `?workers=true`, the API adds `workerVersions` and
 * `workersInSync`, e.g. `{ 'v1.36.8': 1 }` and `true`.
 */
export const KUBERNETES_VERSION_CHECK = {
  available: ['1.37', '1.36', '1.35', '1.34'],
  installed: '1.36',
  latest: '1.37',
  needUpdate: true,
};

/** A zone an organisation may create clusters in, as returned by `GET /v4/kubernetes/organisations/{ownerId}/zones` */
export const KUBERNETES_ZONE = {
  id: KUBERNETES_CLUSTER.zoneId,
  name: 'par',
  deploymentProfiles: [{ id: 'kubernetes_deployment_profile_00000000-0000-4000-8000-000000000791', prodDefault: true }],
};
