// TODO: Move this to the Clever Cloud JS Client
import { encodePathSegment } from '../lib/encode-path-segment.js';

/**
 * GET /networkgroups/organisations/{ownerId}/networkgroups/search?query
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.query
 */
export function searchNetworkGroupOrResource(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'get',
    url: `/v4/networkgroups/organisations/${encodePathSegment(params.ownerId)}/networkgroups/search`,
    headers: { Accept: 'application/json' },
    queryParams: { query: params.query },
    // no body
  });
}
