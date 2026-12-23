import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { config } from '../config/config.js';
import { getCacheDir } from '../config/paths.js';
import { Logger } from '../logger.js';
import { durationInSeconds } from '../parsers.js';
import { readJson } from './fs.js';
import { assertK8sCredentialValidity, describeTransientError, getErrorStatus, k8sGetKubeconfig } from './k8s.js';
import { readClientCredential } from './kubeconfig.js';

/**
 * @typedef {import('./k8s.js').K8sClusterRef} K8sClusterRef
 * @typedef {import('./kubeconfig.js').ClientCredential} ClientCredential
 */

/** How long the certificates kubectl gets from the CLI are valid by default */
export const DEFAULT_K8S_CREDENTIAL_VALIDITY = 'PT1H';

// Renew a certificate once this part of its validity remains, so that there is time left when the renewal fails
const RENEWAL_THRESHOLD = 0.2;
// kubectl waits for the renewal: give up well before the 5 minutes of the API client. Not sooner, as the API creates a
// private key for each certificate
const RENEWAL_TIMEOUT_MS = 30 * 1000;
// The user is logged out, lost access to the organisation, or the cluster is gone
const ACCESS_LOST_STATUSES = [401, 403, 404];

const CachedCredentialSchema = z.object({
  clientCertificate: z.string(),
  clientKey: z.string(),
  startDate: z.coerce.date(),
  expirationDate: z.coerce.date(),
});

/**
 * Get a short-lived credential of a Kubernetes cluster. kubectl asks for one each time it starts: keep it in a file, and
 * get a new one when it is about to expire
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {object} [orgIdOrName] The organisation the user named, to repeat in the suggested commands
 * @param {object} options
 * @param {'public'|'network-group'} [options.endpoint] The API server address, the public one by default
 * @param {string} options.validity How long the certificate is valid, as an ISO 8601 duration
 * @returns {Promise<ClientCredential>}
 */
export async function k8sGetCredential(ref, orgIdOrName, { endpoint, validity }) {
  // The account too: a credential must not be used after a logout, nor with another profile
  const account = sha256(config.activeProfile?.token ?? '');
  const cacheKey = [config.get('API_HOST'), ref.ownerId, ref.clusterId, endpoint ?? 'public', validity, account];
  const cached = await readCachedCredential(cacheKey);
  if (cached != null) {
    const remainingMs = cached.expirationDate.getTime() - Date.now();
    if (remainingMs > durationInSeconds(validity) * 1000 * RENEWAL_THRESHOLD) {
      return cached;
    }
  }

  let credential;
  try {
    const options = { endpoint, validity, timeoutMs: RENEWAL_TIMEOUT_MS };
    credential = readClientCredential(await k8sGetKubeconfig(ref, orgIdOrName, options));
    assertK8sCredentialValidity(credential, validity, ref);
  } catch (error) {
    if (ACCESS_LOST_STATUSES.includes(getErrorStatus(error))) {
      await deleteCachedCredential(cacheKey);
      throw error;
    }
    if (cached == null) {
      throw error;
    }
    // When fetch() fails, the API client also leaves a rejected promise that nothing handles, which ends the process
    process.on('unhandledRejection', (reason) => Logger.debug(`Network error already handled: ${reason}`));
    warn(
      `Could not renew the Kubernetes credential (${describeTransientError(error)}), using the current one until ${cached.expirationDate.toISOString()}`,
    );
    return cached;
  }

  await writeCachedCredential(cacheKey, credential);
  return credential;
}

/**
 * Delete the cached credentials of every cluster and profile
 * @returns {Promise<void>}
 */
export async function k8sDeleteCachedCredentials() {
  try {
    await fs.rm(getCredentialsDir(), { recursive: true, force: true });
  } catch (error) {
    warn(`Cannot delete the cached Kubernetes credentials: ${error.message}`);
  }
}

/**
 * @returns {string}
 */
function getCredentialsDir() {
  return path.join(getCacheDir(), 'k8s-credentials');
}

/**
 * @param {Array<string>} cacheKey
 * @returns {string}
 */
function getCacheFile(cacheKey) {
  return path.join(getCredentialsDir(), `${sha256(JSON.stringify(cacheKey))}.json`);
}

/**
 * @param {Array<string>} cacheKey
 * @returns {Promise<ClientCredential|null>} null without a credential that is still valid. An expired one is deleted
 */
async function readCachedCredential(cacheKey) {
  let content;
  try {
    content = await readJson(getCacheFile(cacheKey));
  } catch {
    // No file yet, or an unreadable one: it will be replaced
    return null;
  }
  const { data } = CachedCredentialSchema.safeParse(content);
  if (data != null && data.expirationDate.getTime() <= Date.now()) {
    await deleteCachedCredential(cacheKey);
    return null;
  }
  return data ?? null;
}

/**
 * Only the user can read the file. It is replaced at once, as several kubectl may run at the same time. The cache is
 * optional: without it, the credential still works
 * @param {Array<string>} cacheKey
 * @param {ClientCredential} credential
 * @returns {Promise<void>}
 */
async function writeCachedCredential(cacheKey, credential) {
  try {
    const cacheFile = getCacheFile(cacheKey);
    const cacheDir = getCredentialsDir();
    const temporaryFile = `${cacheFile}.${randomUUID()}`;
    await fs.mkdir(cacheDir, { recursive: true, mode: 0o700 });
    // The mode above is only for a new directory
    await fs.chmod(cacheDir, 0o700);
    try {
      await fs.writeFile(temporaryFile, JSON.stringify(credential), { mode: 0o600, flag: 'wx' });
      await fs.rename(temporaryFile, cacheFile);
    } finally {
      await fs.rm(temporaryFile, { force: true });
    }
  } catch (error) {
    warn(`Cannot cache the Kubernetes credential, the next kubectl command will get a new one: ${error.message}`);
  }
}

/**
 * @param {Array<string>} cacheKey
 * @returns {Promise<void>}
 */
async function deleteCachedCredential(cacheKey) {
  try {
    await fs.rm(getCacheFile(cacheKey), { force: true });
  } catch (error) {
    warn(`Cannot delete the cached Kubernetes credential: ${error.message}`);
  }
}

/**
 * @param {string} message
 */
function warn(message) {
  // Not Logger.warn(), which prints on stdout: kubectl parses it
  Logger.printErrorLine(`[WARN] ${message}`);
}

/**
 * @param {string} text
 * @returns {string}
 */
function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}
