// TODO: Move this to the Clever Cloud JS Client

/**
 * GET /v2/organisations/{id}/members/{userId}/tags
 * @param {Object} params
 * @param {String} params.id
 * @param {String} params.userId
 */
export function getMemberTags(params) {
  return Promise.resolve({
    method: 'get',
    url: `/v2/organisations/${params.id}/members/${params.userId}/tags`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * PUT /v2/organisations/{id}/members/{userId}/tags/{tag}
 * @param {Object} params
 * @param {String} params.id
 * @param {String} params.userId
 * @param {String} params.tag
 */
export function addMemberTag(params) {
  return Promise.resolve({
    method: 'put',
    url: `/v2/organisations/${params.id}/members/${params.userId}/tags/${params.tag}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}

/**
 * DELETE /v2/organisations/{id}/members/{userId}/tags/{tag}
 * @param {Object} params
 * @param {String} params.id
 * @param {String} params.userId
 * @param {String} params.tag
 */
export function removeMemberTag(params) {
  return Promise.resolve({
    method: 'delete',
    url: `/v2/organisations/${params.id}/members/${params.userId}/tags/${params.tag}`,
    headers: { Accept: 'application/json' },
    // no queryParams
    // no body
  });
}
