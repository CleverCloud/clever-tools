import { getSummary } from '@clevercloud/client/esm/api/v2/user.js';
import { findAddonsByAddonProvider } from '../models/ids-resolver.js';
import { filterOwners } from '../models/organisation.js';
import { sendToApi } from '../models/send-to-api.js';
import { durationInSeconds } from '../parsers.js';
import { resolveAddonByNameOrId } from './resolve-addon.js';

/**
 * Resolve a Materia TS add-on from its add-on ID, real ID (`ts_…`) or name
 * @param {string} addonIdOrRealIdOrName
 * @param {{ orga_id?: string, orga_name?: string }} [org]
 * @returns {Promise<{ ownerId: string, addonId: string, materiaTsId: string, name: string }>} The owner, the add-on ID, and the real ID the Materia TS API takes
 */
export async function resolveMateriaTs(addonIdOrRealIdOrName, org) {
  const { name, addonId, realId, ownerId } = await resolveAddonByNameOrId(addonIdOrRealIdOrName, org, {
    accept: (addon) => addon.realId?.startsWith('ts_'),
    kind: 'Materia TS',
  });
  return { ownerId, addonId, materiaTsId: realId, name };
}

/**
 * List the Materia TS add-ons of the user and of their organisations
 * @param {{ orga_id?: string, orga_name?: string }} [org] Only list the add-ons of this owner
 * @throws {Error} If `org` names no owner, or several
 * @returns {Promise<Array<{ ownerId: string, ownerName: string, addonId: string, materiaTsId: string, name: string }>>}
 */
export async function listMateriaTs(org) {
  const ownerIds = org != null ? await matchingOwnerIds(org) : null;
  const addons = await findAddonsByAddonProvider('ts');
  return addons
    .filter((addon) => ownerIds == null || ownerIds.has(addon.ownerId))
    .map(({ ownerId, ownerName, addonId, realId, name }) => ({
      ownerId,
      ownerName,
      addonId,
      materiaTsId: realId,
      name,
    }));
}

/**
 * @param {{ orga_id?: string, orga_name?: string }} org
 * @returns {Promise<Set<string>>}
 */
async function matchingOwnerIds(org) {
  const summary = await getSummary().then(sendToApi);
  const owners = filterOwners([summary.user, ...summary.organisations], org);
  // filterOwners keeps nothing, without an error, for an unknown ID
  if (owners.length === 0) {
    throw new Error('Organisation not found');
  }
  return new Set(owners.map((owner) => owner.id));
}

/**
 * Spell a duration the way the Materia TS API reads it, as ISO 8601
 * @param {string} duration An ISO 8601 duration, sent as typed, or a short one such as 2d or 36h
 * @returns {string}
 */
export function isoDuration(duration) {
  if (/^P/i.test(duration)) {
    return duration.toUpperCase();
  }
  return `PT${durationInSeconds(duration)}S`;
}
