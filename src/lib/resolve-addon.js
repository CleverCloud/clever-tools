import { findAddonsByNameOrId } from '../models/ids-resolver.js';
import { ambiguousNameError } from './ambiguous-name-error.js';
import { styleText } from './style-text.js';

/**
 * Resolve a single add-on from its add-on ID, real ID or name
 * @param {string} addonIdOrRealIdOrName
 * @param {{ orga_id?: string, orga_name?: string }} [org]
 * @param {{ accept?: (addon: { name: string, addonId: string, realId: string, providerId: string, ownerId: string }) => boolean, kind?: string }} [filter]
 *   Only keep the add-ons `accept` returns true for, `kind` naming them in the error when none is left
 * @throws {Error} If no add-on matches, if the matching ones are all refused, or if several are kept
 * @returns {Promise<{ name: string, addonId: string, realId: string, providerId: string, ownerId: string }>}
 */
export async function resolveAddonByNameOrId(addonIdOrRealIdOrName, org, { accept = () => true, kind } = {}) {
  const found = await findAddonsByNameOrId(addonIdOrRealIdOrName, org);

  if (found.length === 0) {
    throw new Error(`Add-on ${addonIdOrRealIdOrName} not found`);
  }

  // Filter before counting: a name shared with another kind of add-on is not ambiguous
  const addons = found.filter(accept);

  if (addons.length === 0) {
    throw new Error(`Add-on ${styleText('red', addonIdOrRealIdOrName)} is not a ${kind ?? 'supported'} add-on`);
  }

  if (addons.length > 1) {
    const candidates = addons.map(({ name, addonId, ownerId }) => ({
      name,
      id: addonId,
      details: `owner ${ownerId}`,
    }));
    throw ambiguousNameError(addonIdOrRealIdOrName, candidates);
  }

  return addons[0];
}
