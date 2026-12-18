import { list as listAddons } from '../models/addon.js';
import { resolveAddonByNameOrId } from './resolve-addon.js';

/** The provider ID of the Materia TS add-ons, the one test of what is a Materia TS add-on */
const MATERIA_TS_PROVIDER_ID = 'ts';

/**
 * Resolve a Materia TS add-on from its add-on ID, real ID (`ts_…`) or name
 * @param {string} addonIdOrRealIdOrName
 * @param {{ orga_id?: string, orga_name?: string }} [org]
 * @returns {Promise<{ ownerId: string, addonId: string, materiaTsId: string, name: string }>} The owner, the add-on ID, and the real ID the Materia TS API takes
 */
export async function resolveMateriaTs(addonIdOrRealIdOrName, org) {
  const { name, addonId, realId, ownerId } = await resolveAddonByNameOrId(addonIdOrRealIdOrName, org, {
    accept: (addon) => addon.providerId === MATERIA_TS_PROVIDER_ID,
    kind: 'Materia TS',
  });
  return { ownerId, addonId, materiaTsId: realId, name };
}

/**
 * List the Materia TS add-ons of an owner
 * @param {string} ownerId
 * @returns {Promise<Array<{ ownerId: string, addonId: string, materiaTsId: string, name: string }>>}
 */
export async function listMateriaTs(ownerId) {
  const addons = await listAddons(ownerId);
  return addons
    .filter((addon) => addon.provider.id === MATERIA_TS_PROVIDER_ID)
    .map((addon) => ({ ownerId, addonId: addon.id, materiaTsId: addon.realId, name: addon.name }));
}
