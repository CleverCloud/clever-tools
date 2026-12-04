import {
  removeMemberTag as deleteMemberTag,
  getMemberTags,
  addMemberTag as putMemberTag,
} from '../clever-client/members.js';
import { resolveOrganisationAndUser } from '../models/organisation.js';
import { sendToApi } from '../models/send-to-api.js';
import { formatOrganisationLabel } from './organisation-format.js';
import { assertNotPersonalSpace, fetchMembersIfReadable, resolveMember } from './organisation-members.js';

/**
 * A member of an organisation, as the tags commands designate it
 * @typedef {object} TaggedMember
 * @property {{ id: string, name: string, isPersonal: boolean }} organisation
 * @property {string} userId
 * @property {string} label Email of the member, or its ID when the member list is not readable
 */

/**
 * Resolve the organisation and the member whose tags are managed
 * @param {{ orga_id?: string, orga_name?: string }} orgaIdOrName
 * @param {string} memberIdOrEmail
 * @returns {Promise<TaggedMember>}
 */
export async function resolveTaggedMember(orgaIdOrName, memberIdOrEmail) {
  const { organisation, currentUserId } = await resolveOrganisationAndUser(orgaIdOrName);
  assertNotPersonalSpace(organisation);
  // The member list can be unreadable: a member given by ID is used anyway
  const members = await fetchMembersIfReadable(organisation.id, currentUserId);
  const member = resolveMember(members, memberIdOrEmail, formatOrganisationLabel(organisation));
  return { organisation, userId: member?.id ?? memberIdOrEmail, label: member?.email ?? memberIdOrEmail };
}

/**
 * @param {TaggedMember} taggedMember
 * @returns {Promise<Array<string>>}
 */
export async function listMemberTags({ organisation, userId }) {
  return getMemberTags({ id: organisation.id, userId }).then(sendToApi);
}

/**
 * @param {TaggedMember} taggedMember
 * @param {string} tag
 * @returns {Promise<void>}
 */
export async function addMemberTag({ organisation, userId }, tag) {
  await putMemberTag({ id: organisation.id, userId, tag: encodeURIComponent(tag) }).then(sendToApi);
}

/**
 * @param {TaggedMember} taggedMember
 * @param {string} tag
 * @returns {Promise<void>}
 */
export async function removeMemberTag({ organisation, userId }, tag) {
  await deleteMemberTag({ id: organisation.id, userId, tag: encodeURIComponent(tag) }).then(sendToApi);
}
