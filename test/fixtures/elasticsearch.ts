/** Raw item of `GET /v4/elasticsearch/plans`: the size of each node of a cluster. */
export interface RawElasticsearchPlan {
  name: string;
  cpu: number;
  memoryMB: number;
  diskMB: number;
}

/** Raw item of `GET /v4/elasticsearch/versions`. */
export interface RawElasticsearchVersion {
  major: number;
  minor: number;
  patch: number;
}

export const ES_PLAN_M: RawElasticsearchPlan = { name: 'M', cpu: 2, memoryMB: 4096, diskMB: 122880 };
export const ES_PLAN_L: RawElasticsearchPlan = { name: 'L', cpu: 4, memoryMB: 8192, diskMB: 245760 };
export const ES_PLAN_XL: RawElasticsearchPlan = { name: 'XL', cpu: 6, memoryMB: 16384, diskMB: 460800 };

export const ES_VERSION_9_5_6: RawElasticsearchVersion = { major: 9, minor: 5, patch: 6 };
export const ES_VERSION_9_4_9: RawElasticsearchVersion = { major: 9, minor: 4, patch: 9 };
export const ES_VERSION_8_19_25: RawElasticsearchVersion = { major: 8, minor: 19, patch: 25 };

/** Raw node of an Elasticsearch cluster. */
export interface RawElasticsearchNode {
  id: string;
  plan: RawElasticsearchPlan;
}

/** Raw body of `GET /v4/elasticsearch/organisations/{ownerId}/clusters/{clusterId}`, also an item of the list. */
export interface RawElasticsearchCluster {
  id: string;
  name: string;
  ownerId: string;
  creationDate: string;
  username: string;
  version: RawElasticsearchVersion;
  networkGroupId: string;
  networkGroupOrigin: 'SYSTEM_CREATED' | 'USER_PROVIDED';
  deploymentStatus: 'provisioning' | 'deploying' | 'deployed' | 'failed' | 'halted' | 'deleting';
  nodes: Array<RawElasticsearchNode>;
}

/** Raw body of `GET .../clusters/{clusterId}/credentials`. */
export interface RawElasticsearchCredentials {
  username: string;
  password: string;
}

export const ES_CLUSTER_DEPLOYED: RawElasticsearchCluster = {
  id: 'elasticsearchCluster_00000000-0000-4000-8000-000000000600',
  name: 'my-es-cluster',
  ownerId: 'orga_00000000-0000-4000-8000-000000000200',
  creationDate: '2026-11-23T10:12:04.29231Z',
  username: 'uK3vT9qLm2ZsP0aWb7Yc',
  version: ES_VERSION_9_5_6,
  networkGroupId: 'ng_00000000-0000-4000-8000-000000000700',
  networkGroupOrigin: 'USER_PROVIDED',
  deploymentStatus: 'deployed',
  nodes: [
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000650', plan: ES_PLAN_M },
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000651', plan: ES_PLAN_M },
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000652', plan: ES_PLAN_M },
  ],
};

export const ES_CLUSTER_PROVISIONING: RawElasticsearchCluster = {
  id: 'elasticsearchCluster_00000000-0000-4000-8000-000000000601',
  name: 'my-es-staging',
  ownerId: 'orga_00000000-0000-4000-8000-000000000200',
  creationDate: '2026-12-04T21:15:10.29231Z',
  username: 'uLXZtKHFN9ZBpePMVTII',
  version: ES_VERSION_9_4_9,
  networkGroupId: 'ng_00000000-0000-4000-8000-000000000701',
  networkGroupOrigin: 'SYSTEM_CREATED',
  deploymentStatus: 'provisioning',
  nodes: [
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000653', plan: ES_PLAN_L },
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000654', plan: ES_PLAN_L },
    { id: 'elasticsearchNode_00000000-0000-4000-8000-000000000655', plan: ES_PLAN_L },
  ],
};

export const ES_CREDENTIALS_DEPLOYED: RawElasticsearchCredentials = {
  username: ES_CLUSTER_DEPLOYED.username,
  password: 'fixture-password-0123',
};
