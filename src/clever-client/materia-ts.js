import { encodePathSegment } from '../lib/encode-path-segment.js';

/**
 * GET /tenants/{ownerId}/materiats/{materiaTsId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 */
export function getMateriaTs(params) {
  return Promise.resolve({
    method: 'get',
    url: materiaTsPath(params),
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * PATCH /tenants/{ownerId}/materiats/{materiaTsId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 * @param {Array<{ op: string, path: string, value?: unknown }>} operations JSON Patch (RFC 6902) operations
 */
export function updateMateriaTs(params, operations) {
  return Promise.resolve({
    method: 'PATCH',
    url: materiaTsPath(params),
    headers: { 'Content-Type': 'application/json-patch+json', Accept: 'application/json' },
    // no queryParams
    // The client only serialises `application/json` bodies
    body: JSON.stringify(operations),
  });
}

/**
 * GET /tenants/{ownerId}/materiats/{materiaTsId}/usage
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 */
export function getMateriaTsUsage(params) {
  return Promise.resolve({
    method: 'get',
    url: `${materiaTsPath(params)}/usage`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * GET /tenants/{ownerId}/materiats/{materiaTsId}/stats?since={since}&until={until}&interval={interval}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 * @param {String} [params.since] RFC 3339 date-time
 * @param {String} [params.until] RFC 3339 date-time
 * @param {String} [params.interval] ISO 8601 duration
 */
export function getMateriaTsStats(params) {
  return Promise.resolve({
    method: 'get',
    url: `${materiaTsPath(params)}/stats`,
    headers: { Accept: 'application/json' },
    queryParams: { since: params.since, until: params.until, interval: params.interval },
    // no body
  });
}

/**
 * GET /materiats/quotas
 */
export function getMateriaTsQuotaBounds() {
  return Promise.resolve({
    method: 'get',
    url: '/materiats/quotas',
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 */
function materiaTsPath(params) {
  return `/tenants/${encodePathSegment(params.ownerId)}/materiats/${encodePathSegment(params.materiaTsId)}`;
}
