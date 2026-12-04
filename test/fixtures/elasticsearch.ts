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
