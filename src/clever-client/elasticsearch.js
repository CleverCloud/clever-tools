// TODO: Move this to the Clever Cloud JS Client

/**
 * GET /v4/elasticsearch/plans
 * @param {Object} [_params]
 */
export function getElasticsearchPlans(_params) {
  return Promise.resolve({
    method: 'get',
    url: '/v4/elasticsearch/plans',
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/elasticsearch/versions
 * @param {Object} [_params]
 */
export function getElasticsearchVersions(_params) {
  return Promise.resolve({
    method: 'get',
    url: '/v4/elasticsearch/versions',
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/elasticsearch/organisations/{ownerId}/clusters
 * @param {Object} params
 * @param {String} params.ownerId
 */
export function listElasticsearchClusters(params) {
  return Promise.resolve({
    method: 'get',
    url: `/v4/elasticsearch/organisations/${params.ownerId}/clusters`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/elasticsearch/organisations/{ownerId}/clusters/{clusterId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function getElasticsearchCluster(params) {
  return Promise.resolve({
    method: 'get',
    url: `/v4/elasticsearch/organisations/${params.ownerId}/clusters/${params.clusterId}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/elasticsearch/organisations/{ownerId}/clusters/{clusterId}/credentials
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function getElasticsearchCredentials(params) {
  return Promise.resolve({
    method: 'get',
    url: `/v4/elasticsearch/organisations/${params.ownerId}/clusters/${params.clusterId}/credentials`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * POST /v4/elasticsearch/organisations/{ownerId}/clusters
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {Object} body
 */
export function createElasticsearchCluster(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `/v4/elasticsearch/organisations/${params.ownerId}/clusters`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * DELETE /v4/elasticsearch/organisations/{ownerId}/clusters/{clusterId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function deleteElasticsearchCluster(params) {
  return Promise.resolve({
    method: 'delete',
    url: `/v4/elasticsearch/organisations/${params.ownerId}/clusters/${params.clusterId}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}
