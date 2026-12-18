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
 * GET /tenants/{ownerId}/materiats/{materiaTsId}/tokens?includeExpired={includeExpired}&includeRevoked={includeRevoked}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 * @param {Boolean} params.includeExpired
 * @param {Boolean} params.includeRevoked
 */
export function listMateriaTsTokens(params) {
  return Promise.resolve({
    method: 'get',
    url: `${materiaTsPath(params)}/tokens`,
    headers: { Accept: 'application/json' },
    // A false flag is left out: the API's default
    queryParams: {
      includeExpired: params.includeExpired || null,
      includeRevoked: params.includeRevoked || null,
    },
    // no body
  });
}

/**
 * POST /tenants/{ownerId}/materiats/{materiaTsId}/tokens
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 * @param {Object} body
 */
export function createMateriaTsToken(params, body) {
  return Promise.resolve({
    method: 'post',
    url: `${materiaTsPath(params)}/tokens`,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    // no queryParams
    body,
  });
}

/**
 * DELETE /tenants/{ownerId}/materiats/{materiaTsId}/tokens/{tokenId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 * @param {String} params.tokenId
 */
export function revokeMateriaTsToken(params) {
  return Promise.resolve({
    method: 'delete',
    url: `${materiaTsPath(params)}/tokens/${encodePathSegment(params.tokenId)}`,
    headers: { Accept: 'application/json' },
    // no queryParams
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
