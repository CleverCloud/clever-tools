// TODO: Move this to the Clever Cloud JS Client
import { encodePathSegment } from '../lib/encode-path-segment.js';

/**
 * GET /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains?status={status}&executionStatus={executionStatus}&executionStatusNotIn={executionStatusNotIn}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.status
 * @param {String} params.executionStatus
 * @param {String} params.executionStatusNotIn
 */
export function getDrains(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'get',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains`,
    headers: { Accept: 'application/json' },
    queryParams: {
      status: params.status,
      executionStatus: params.executionStatus,
      executionStatusNotIn: params.executionStatusNotIn,
    },
    // no body
  });
}

/**
 * GET /v4/drains/organisations/{ownerId}/drains?status={status}&executionStatus={executionStatus}&executionStatusNotIn={executionStatusNotIn}
 * @param {Object} params
 * @param {string} params.ownerId
 * @param {string} [params.status]
 * @param {string} [params.executionStatus]
 * @param {string} [params.executionStatusNotIn]
 */
export function getOwnerDrains(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'get',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/drains`,
    headers: { Accept: 'application/json' },
    queryParams: {
      status: params.status,
      executionStatus: params.executionStatus,
      executionStatusNotIn: params.executionStatusNotIn,
    },
    // no body
  });
}

/**
 * POST /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {Object} params.body
 */
export function createDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'post',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains`,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: params.body,
  });
}

/**
 * DELETE /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains/{drainId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.drainId
 */
export function deleteDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'delete',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains/${encodePathSegment(params.drainId)}`,
    headers: { Accept: 'application/json' },
    // no body
  });
}

/**
 * GET /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains/{drainId}
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.drainId
 */
export function getDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'get',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains/${encodePathSegment(params.drainId)}`,
    headers: { Accept: 'application/json' },
    // no body
  });
}

/**
 * PUT /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains/{drainId}/disable
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.drainId
 */
export function disableDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'put',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains/${encodePathSegment(params.drainId)}/disable`,
    headers: { Accept: 'application/json' },
    // no body
  });
}

/**
 * PUT /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains/{drainId}/enable
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.drainId
 */
export function enableDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'put',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains/${encodePathSegment(params.drainId)}/enable`,
    headers: { Accept: 'application/json' },
    // no body
  });
}

/**
 * POST /v4/drains/organisations/{ownerId}/resources/{resourceId}/drains/{drainId}/check
 * @param {Object} params
 * @param {String} params.ownerId
 * @param {String} params.resourceId
 * @param {String} params.drainId
 */
export function checkDrain(params) {
  // no multipath for /self or /organisations/{id}
  return Promise.resolve({
    method: 'post',
    url: `/v4/drains/organisations/${encodePathSegment(params.ownerId)}/resources/${encodePathSegment(params.resourceId)}/drains/${encodePathSegment(params.drainId)}/check`,
    headers: { Accept: 'application/json' },
    // no body
  });
}
