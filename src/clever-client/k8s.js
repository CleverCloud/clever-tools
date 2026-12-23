// TODO: Move this to the Clever Cloud JS Client
import { encodePathSegment } from '../lib/encode-path-segment.js';

/**
 * @param {string} ownerId
 * @returns {string}
 */
function ownerPath(ownerId) {
  return `/v4/kubernetes/organisations/${encodePathSegment(ownerId)}`;
}

/**
 * @param {{ ownerId: string, clusterId: string }} params
 * @returns {string}
 */
function clusterPath({ ownerId, clusterId }) {
  return `${ownerPath(ownerId)}/clusters/${encodePathSegment(clusterId)}`;
}

/**
 * @param {{ ownerId: string, clusterId: string, nodeGroupId: string }} params
 * @returns {string}
 */
function nodeGroupPath(params) {
  return `${clusterPath(params)}/node-groups/${encodePathSegment(params.nodeGroupId)}`;
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {Object} body
 */
export function createK8sCluster(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${ownerPath(params.ownerId)}/clusters`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * PATCH /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} body
 */
export function updateK8sCluster(params, body) {
  return Promise.resolve({
    method: 'PATCH',
    url: clusterPath(params),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * DELETE /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function deleteK8sCluster(params) {
  return Promise.resolve({
    method: 'delete',
    url: clusterPath(params),
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters
 * @param {Object} params
 * @param {String} params.ownerId
 */
export function listK8sClusters(params) {
  return Promise.resolve({
    method: 'get',
    url: `${ownerPath(params.ownerId)}/clusters`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function getK8sCluster(params) {
  return Promise.resolve({
    method: 'get',
    url: clusterPath(params),
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/kubeconfig.yaml
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} [queryParams]
 * @param {'LOADBALANCER'|'NETWORKGROUP'|'APISERVER_IP'} [queryParams.type]
 * @param {String} [queryParams.validity] How long the client certificate is valid, as an ISO 8601 duration made of days,
 *   hours, minutes and seconds (e.g. PT8H), a long time when absent. An API that does not know it yet ignores it
 */
export function getK8sKubeconfig(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `${clusterPath(params)}/kubeconfig.yaml`,
    // headers: { Accept: 'application/x-yaml' },
    queryParams,
    // no body
  });
}

/**
 * PATCH /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups/{nodeGroupId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.nodeGroupId
 * @param {Object} body
 */
export function updateK8sNodeGroup(params, body) {
  return Promise.resolve({
    method: 'PATCH',
    url: nodeGroupPath(params),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * DELETE /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups/{nodeGroupId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.nodeGroupId
 */
export function deleteK8sNodeGroup(params) {
  return Promise.resolve({
    method: 'delete',
    url: nodeGroupPath(params),
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} body
 */
export function createK8sNodeGroup(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${clusterPath(params)}/node-groups`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} [queryParams]
 * @param {string[]} [queryParams.status] The statuses of the node groups to list, all but DELETED when absent
 */
export function listK8sNodeGroups(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `${clusterPath(params)}/node-groups`,
    headers: { Accept: 'application/json' },
    queryParams,
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups/{nodeGroupId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.nodeGroupId
 */
export function getK8sNodeGroup(params) {
  return Promise.resolve({
    method: 'get',
    url: nodeGroupPath(params),
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/node-groups/{nodeGroupId}/nodes
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.nodeGroupId
 * @param {Object} [queryParams]
 * @param {Array<String>} [queryParams.status] Statuses of the nodes to list
 */
export function listK8sNodeGroupNodes(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `${nodeGroupPath(params)}/nodes`,
    headers: { Accept: 'application/json' },
    queryParams,
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/events
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} [queryParams]
 * @param {Number} [queryParams.limit]
 */
export function listK8sEvents(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `${clusterPath(params)}/events`,
    headers: { Accept: 'application/json' },
    queryParams,
    // no body
  });
}

/**
 * GET /kubernetes/product
 */
export function getK8sPlatformProduct() {
  return Promise.resolve({
    method: 'get',
    url: `/kubernetes/product`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /tenants/{id}/kubernetes/product
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {Object} [queryParams]
 * @param {string} [queryParams.zone] The ID of the zone, the zone a creation naming none uses when absent
 */
export function getK8sTenantProduct(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `/tenants/${encodePathSegment(params.ownerId)}/kubernetes/product`,
    headers: { Accept: 'application/json' },
    queryParams,
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/version/check
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} [queryParams]
 * @param {Boolean} [queryParams.workers]
 */
export function getK8sVersionCheck(params, queryParams = {}) {
  return Promise.resolve({
    method: 'get',
    url: `${clusterPath(params)}/version/check`,
    headers: { Accept: 'application/json' },
    queryParams,
    // no body
  });
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/version/update
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} body
 * @param {String} body.targetVersion
 * @param {'ALL'|'CONTROL_PLANE'|'WORKERS'} [body.scope]
 * @param {'STRICT'|'FORCE'} [body.drainPolicy]
 */
export function updateK8sVersion(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${clusterPath(params)}/version/update`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/resume
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} body
 * @param {'STRICT'|'FORCE'} [body.drainPolicy]
 */
export function resumeK8sCluster(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${clusterPath(params)}/resume`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/redeploy
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {Object} body
 * @param {'STRICT'|'FORCE'} [body.drainPolicy]
 */
export function redeployK8sCluster(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${clusterPath(params)}/redeploy`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * POST /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/plugins/reconcile
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 */
export function reconcileK8sPlugins(params) {
  return Promise.resolve({
    method: 'post',
    url: `${clusterPath(params)}/plugins/reconcile`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/quota
 * @param {Object} params
 * @param {String} params.ownerId
 */
export function getK8sQuota(params) {
  return Promise.resolve({
    method: 'get',
    url: `${ownerPath(params.ownerId)}/quota`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/usage
 * @param {Object} params
 * @param {String} params.ownerId
 */
export function listK8sUsage(params) {
  return Promise.resolve({
    method: 'get',
    url: `${ownerPath(params.ownerId)}/usage`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * PUT /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/tags/{tag}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.tag
 */
export function addK8sClusterTag(params) {
  return Promise.resolve({
    method: 'put',
    url: `${clusterPath(params)}/tags/${encodePathSegment(params.tag)}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * DELETE /v4/kubernetes/organisations/{ownerId}/clusters/{clusterId}/tags/{tag}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.clusterId
 * @param {String} params.tag
 */
export function removeK8sClusterTag(params) {
  return Promise.resolve({
    method: 'delete',
    url: `${clusterPath(params)}/tags/${encodePathSegment(params.tag)}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /v4/kubernetes/organisations/{ownerId}/zones
 * @param {Object} params
 * @param {String} params.ownerId
 */
export function listK8sZones(params) {
  return Promise.resolve({
    method: 'get',
    url: `${ownerPath(params.ownerId)}/zones`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}
