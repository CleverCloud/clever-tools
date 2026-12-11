import { getSummary } from '@clevercloud/client/esm/api/v2/user.js';
import { loadIdsCache, writeIdsCache } from '../config/cache.js';
import { Logger } from '../logger.js';
import * as Organisation from './organisation.js';
import { sendToApi } from './send-to-api.js';
import * as User from './user.js';

/*
This system uses a simplified representation of the summary to expose IDs links:

* app ID => owner ID
* add-on ID => owner ID
* real add-on ID => owner ID
* add-on ID => real add-on ID
* real add-on ID => add-on ID

{
  owners: {
    [appid]: [ownerId],
    [addonId]: [ownerId],
    [realId]: [ownerId],
  },
  addons: {
    [addonId]: { realId: [realId], addonId: [addonId] },
    [realId]: { realId: [realId], addonId: [addonId] },
  },
}
 */

export async function resolveOwnerId(id) {
  return getIdFromCacheOrSummary((ids) => ids.owners[id]);
}

export async function resolveAddon(addonIdOrRealId) {
  const result = await getIdFromCacheOrSummary((ids) => {
    const addon = ids.addons[addonIdOrRealId];
    if (addon == null) {
      return null;
    }
    const ownerId = ids.owners[addon.realId];
    return { ownerId, addonId: addon.addonId, realId: addon.realId };
  });
  if (result == null) {
    throw new Error(`Add-on ${addonIdOrRealId} does not exist`);
  }
  return result;
}

/**
 * Resolve the owner of an application, add-on or real add-on ID, with the IDs of the add-on known under this ID.
 * An SFTP application comes with an FS bucket add-on whose add-on ID and real ID are the application ID: `addon` is
 * this add-on.
 * @param {string} id An application, add-on or real add-on ID
 * @returns {Promise<{ ownerId: string, addon: { addonId: string, realId: string }|null }|null>} null if no owner is found
 */
export async function resolveOwnerIdWithAddon(id) {
  return getIdFromCacheOrSummary((ids) => {
    const ownerId = ids.owners[id];
    if (ownerId == null) {
      return null;
    }
    return { ownerId, addon: ids.addons[id] ?? null };
  });
}

async function getIdFromCacheOrSummary(callback) {
  const idsFromCache = await loadIdsCache();
  const idFromCache = callback(idsFromCache);
  if (idFromCache != null) {
    return idFromCache;
  }

  const idsFromSummary = await getIdsFromSummary();
  await writeIdsCache(idsFromSummary);

  const idFromSummary = callback(idsFromSummary);
  if (idFromSummary != null) {
    return idFromSummary;
  }

  return null;
}

async function getIdsFromSummary() {
  const ids = {
    owners: {},
    addons: {},
  };

  const summary = await getSummary().then(sendToApi);

  const owners = [summary.user, ...summary.organisations];

  for (const owner of owners) {
    for (const app of owner.applications) {
      ids.owners[app.id] = owner.id;
    }
    for (const addon of owner.addons) {
      ids.owners[addon.id] = owner.id;
      ids.owners[addon.realId] = owner.id;
      const addonIds = { addonId: addon.id, realId: addon.realId };
      ids.addons[addon.id] = addonIds;
      ids.addons[addon.realId] = addonIds;
    }
    for (const consumer of owner.consumers) {
      ids.owners[consumer.key] = owner.id;
    }
  }

  return ids;
}

/**
 * Get the IDs and owners of found add-ons from a name, ID or real ID
 * @param {string} addonIdOrRealIdOrName
 * @param {{ orga_name?: string, orga_id?: string }} ownerNameOrId
 * @throws {Error} if no add-on is found
 * @throws {Error} if several add-ons are found
 * @returns {Object} The name, IDs, provider ID and owner ID of the add-on { name, addonId, realId, providerId, ownerId }
 */
export async function findAddonsByNameOrId(addonIdOrRealIdOrName, ownerNameOrId) {
  const summary = await getSummary().then(sendToApi);

  Logger.debug(
    `Searching for add-on '${addonIdOrRealIdOrName}' in ${summary.user.id} and ${summary.organisations.map((org) => org.id).join(', ')}`,
  );
  const candidates = [summary.user, ...summary.organisations]
    .flatMap((owner) => owner.addons.map((addon) => ({ addon, owner })))
    .filter(({ addon, owner }) => {
      const matchOwner =
        ownerNameOrId == null || owner.id === ownerNameOrId.orga_id || owner.name === ownerNameOrId.orga_name;
      const matchAddon =
        addon.name === addonIdOrRealIdOrName ||
        addon.realId === addonIdOrRealIdOrName ||
        addon.id === addonIdOrRealIdOrName;
      return matchOwner && matchAddon;
    })
    .map(({ addon, owner }) => ({
      name: addon.name,
      addonId: addon.id,
      realId: addon.realId,
      providerId: addon.providerId,
      ownerId: owner.id,
    }));

  Logger.debug(`Found ${candidates.length} candidate(s):`);
  for (const candidate of candidates) {
    Logger.debug(`  - ${candidate.addonId} (${candidate.ownerId})`);
  }

  return candidates;
}

/**
 * Get the IDs and owners of every add-on of a provider, across the user and its organisations
 * @param {string} provider The add-on provider ID
 * @returns {Promise<Array<Object>>} The name, IDs and owner of each add-on { name, addonId, realId, ownerId, ownerName }
 */
export async function findAddonsByAddonProvider(provider) {
  const summary = await getSummary().then(sendToApi);

  Logger.debug(
    `Searching for ${provider} add-ons in ${summary.user.id} and ${summary.organisations.map((org) => org.id).join(', ')}`,
  );
  const candidates = [summary.user, ...summary.organisations].flatMap((owner) => {
    return owner.addons
      .filter((addon) => addon.providerId === provider)
      .map((addon) => {
        return {
          name: addon.name,
          addonId: addon.id,
          realId: addon.realId,
          ownerId: owner.id,
          ownerName: owner.name,
        };
      });
  });

  Logger.debug(`Found ${candidates.length} candidate(s) for provider ${provider}:`);
  for (const candidate of candidates) {
    Logger.debug(`  - ${candidate.addonId} (${candidate.ownerId})`);
  }

  return candidates;
}

/**
 * Find OAuth consumers by key or name.
 * Fast path: tries the IDs cache first (works for keys).
 * Fallback: fetches the summary and searches by key or name.
 * @param {string} keyOrName
 * @returns {Promise<Array<{ ownerId: string, key: string, name: string }>>}
 */
export async function findOauthConsumersByKeyOrName(keyOrName) {
  const ownerIdFromCache = await resolveOwnerId(keyOrName);
  if (ownerIdFromCache != null) {
    return [{ ownerId: ownerIdFromCache, key: keyOrName }];
  }

  const summary = await getSummary().then(sendToApi);
  const consumers = [summary.user, ...summary.organisations].flatMap((owner) => {
    return owner.consumers.map((c) => ({ ownerId: owner.id, name: c.name, key: c.key }));
  });

  const matchByKey = consumers.find((c) => c.key === keyOrName);
  if (matchByKey) {
    return [matchByKey];
  }

  return consumers.filter((c) => c.name === keyOrName);
}

/**
 * Get the owner ID from an Organisation ID or name
 * @param {object} orgIdOrName The Organisation ID or name
 * @returns {Promise<string>} The owner ID
 */
export async function getOwnerIdFromOrgIdOrName(orgIdOrName) {
  return orgIdOrName != null ? Organisation.getId(orgIdOrName) : User.getCurrentId();
}
