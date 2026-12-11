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
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.materiaTsId
 */
function materiaTsPath(params) {
  return `/tenants/${encodePathSegment(params.ownerId)}/materiats/${encodePathSegment(params.materiaTsId)}`;
}
