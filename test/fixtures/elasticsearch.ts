/** Raw item of `GET /v4/elasticsearch/plans`: the size of each node of a cluster. */
export interface RawElasticsearchPlan {
  name: string;
  cpu: number;
  memoryMB: number;
  diskMB: number;
}

export const ES_PLAN_M: RawElasticsearchPlan = { name: 'M', cpu: 2, memoryMB: 4096, diskMB: 122880 };
export const ES_PLAN_L: RawElasticsearchPlan = { name: 'L', cpu: 4, memoryMB: 8192, diskMB: 245760 };
export const ES_PLAN_XL: RawElasticsearchPlan = { name: 'XL', cpu: 6, memoryMB: 16384, diskMB: 460800 };
