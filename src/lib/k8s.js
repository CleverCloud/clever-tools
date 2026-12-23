import dedent from 'dedent';
import { AI_AGENT } from './ai-agent.js';
import { ambiguousNameError } from './ambiguous-name-error.js';
import { ask, selectAnswer } from './prompts.js';
import { styleText } from './style-text.js';

import {
  createK8sCluster,
  createK8sNodeGroup,
  deleteK8sCluster,
  deleteK8sNodeGroup,
  getK8sCluster,
  getK8sKubeconfig,
  getK8sNodeGroup,
  getK8sPlatformProduct,
  getK8sQuota,
  getK8sTenantProduct,
  getK8sVersionCheck,
  listK8sClusters,
  listK8sEvents,
  listK8sNodeGroupNodes,
  listK8sNodeGroups,
  listK8sUsage,
  listK8sZones,
  reconcileK8sPlugins,
  redeployK8sCluster,
  resumeK8sCluster,
  updateK8sCluster,
  updateK8sNodeGroup,
  updateK8sVersion,
} from '../clever-client/k8s.js';
import { Logger } from '../logger.js';
import { getOwnerIdFromOrgIdOrName } from '../models/ids-resolver.js';
import { sendToApi } from '../models/send-to-api.js';
import { durationInSeconds } from '../parsers.js';
import { formatOrgOption } from './format-org-option.js';

/**
 * @typedef {{ clusterId: string } | { clusterName: string }} K8sClusterIdOrName
 * @typedef {{ ownerId: string, clusterId: string, notFound: string, listEntry?: any }} K8sClusterRef
 */

const DEFAULT_TOPOLOGY = 'ALL_IN_ONE';
// A cluster in one of these statuses is gone, or going: it can no longer be changed
export const K8S_CLUSTER_DELETION_STATUSES = ['TO_DELETE', 'DELETING', 'DELETED'];
export const K8S_NODE_GROUP_DELETION_STATUSES = ['TO_TERMINATE', 'TERMINATING', 'DELETED'];
const WATCH_POLL_DELAY_MS = 10000;
// The polls in a row that may fail before a watch gives up: about 20 s of errors from the API
const WATCH_MAX_FAILED_POLLS = 3;
// The API names its kubeconfig variants after the address they point at
const KUBECONFIG_ENDPOINTS = { public: 'LOADBALANCER', 'network-group': 'NETWORKGROUP' };
// The API makes the validity of a certificate start a few minutes in the past, for the machines whose clock is late
const CREDENTIAL_VALIDITY_TOLERANCE_MS = 60 * 60 * 1000;

/**
 * Send a request to the API, with a message the user can act on when it answers 404 with no message of its own
 * @param {Promise<object>} request
 * @param {string} notFoundMessage
 * @returns {Promise<any>}
 */
async function send(request, notFoundMessage) {
  try {
    return await request.then(sendToApi);
  } catch (error) {
    if (error?.response?.status === 404 && !hasApiMessage(error.responseBody)) {
      throw new Error(notFoundMessage, { cause: error });
    }
    throw error;
  }
}

/**
 * Whether the body of an error carries a message of the API: an empty body, a text one such as the page of a proxy, or
 * a JSON one with no message, does not
 * @param {unknown} responseBody
 * @returns {boolean}
 */
function hasApiMessage(responseBody) {
  if (responseBody == null || typeof responseBody !== 'object') {
    return false;
  }
  const { message, error } = /** @type {{ message?: unknown, error?: unknown }} */ (responseBody);
  const apiMessage = typeof message === 'string' ? message : error;
  return typeof apiMessage === 'string' && apiMessage.trim() !== '';
}

/**
 * @param {string} clusterId
 * @param {object} [orgIdOrName] The organisation the user named, if any
 * @returns {string}
 */
function clusterNotFound(clusterId, orgIdOrName) {
  return `No Kubernetes cluster ${styleText('red', clusterId)} in ${formatOwner(orgIdOrName)}, list them with ${styleText('blue', `clever k8s list${formatOrgOption(orgIdOrName)}`)}`;
}

/**
 * @param {{ orga_id?: string, orga_name?: string }} [orgIdOrName]
 * @returns {string}
 */
function formatOwner(orgIdOrName) {
  if (orgIdOrName == null) {
    return 'your personal space';
  }
  const owner = orgIdOrName.orga_id || orgIdOrName.orga_name;
  return owner.startsWith('user_') ? `the personal space ${owner}` : `the organisation ${owner}`;
}

/**
 * Resolve the owner and the ID of a Kubernetes cluster
 * @param {object} [orgIdOrName] The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @returns {Promise<K8sClusterRef>}
 */
export async function resolveK8sCluster(orgIdOrName, clusterIdOrName) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
  if ('clusterId' in clusterIdOrName) {
    const clusterId = clusterIdOrName.clusterId;
    return { ownerId, clusterId, notFound: clusterNotFound(clusterId, orgIdOrName) };
  }
  const name = clusterIdOrName.clusterName;
  const clusters = await listK8sClusters({ ownerId }).then(sendToApi);
  const matches = clusters.filter((c) => c.name === name && c.status !== 'DELETED');
  if (matches.length === 0) {
    throw new Error(clusterNotFound(name, orgIdOrName));
  }
  if (matches.length > 1) {
    throw ambiguousNameError(name, matches);
  }
  return {
    ownerId,
    clusterId: matches[0].id,
    notFound: clusterNotFound(name, orgIdOrName),
    listEntry: matches[0],
  };
}

/**
 * Resolve a Kubernetes cluster and get it
 * @param {object} [orgIdOrName] The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {boolean} [withDetails] Get the fields of the detail response, such as the node groups; without them, the
 *   cluster found by its name in the list is enough
 * @returns {Promise<K8sClusterRef & { cluster: any }>}
 */
export async function k8sGetClusterRef(orgIdOrName, clusterIdOrName, withDetails = true) {
  const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
  const cluster = await k8sGetResolvedCluster(ref, withDetails);
  return { ...ref, cluster };
}

/**
 * Get a cluster already resolved
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {boolean} [withDetails] Get the fields of the detail response, such as the node groups; without them, the
 *   cluster found by its name in the list is enough
 * @returns {Promise<any>}
 */
export async function k8sGetResolvedCluster(ref, withDetails = true) {
  return !withDetails && ref.listEntry != null ? ref.listEntry : send(getK8sCluster(ref), ref.notFound);
}

/**
 * Get the Kubernetes product of the platform, which needs no organisation (for completions)
 * @returns {Promise<object>}
 */
export async function k8sGetPlatformProduct() {
  return getK8sPlatformProduct().then(sendToApi);
}

/**
 * Whether node auto-provisioning (Karpenter) is installed: either flag enables it, the deprecated `autoscalingEnabled`
 * included, which the API reports alone on the clusters where it was enabled through it
 * @param {object|null} [features]
 * @returns {boolean}
 */
export function isNodeAutoprovisioningEnabled(features) {
  return features?.nodeAutoprovisioning === true || features?.autoscalingEnabled === true;
}

/** What completes the success message of a command that enables node auto-provisioning */
export const NODE_AUTOPROVISIONING_DEFAULTS = ' with node auto-provisioning, default NodePool clever-general-purpose';

/**
 * Format the state of a cluster feature
 *
 * The API reports features by installation evidence, not by requested value, and it doesn't
 * say which way a reconciling cluster is heading: an installation that hasn't landed yet and
 * a removal that has already happened look the same. A `RECONCILING` cluster is therefore
 * shown with the state it currently has, flagged as still moving, rather than guessed.
 * @param {boolean} [installed] The feature value reported by the API
 * @param {string} [clusterStatus] The cluster status
 * @returns {string} The state to display
 */
export function formatFeatureState(installed, clusterStatus) {
  const state = installed === true ? 'enabled' : 'disabled';

  return clusterStatus === 'RECONCILING' ? `${state} (cluster reconciling)` : state;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Create a kubernetes cluster. The API checks the values: the CLI only fills in the ones it needs and the user left out
 * @param {string} name The name of the cluster
 * @param {object} orgIdOrName The organisation ID or name
 * @param {object} [options]
 * @param {string} [options.version] The Kubernetes version to deploy
 * @param {string} [options.description] A free-form description
 * @param {string[]} [options.tags] Semantic tags ("tag" or "key:value")
 * @param {boolean} [options.nodeAutoprovisioning] Enable node auto-provisioning (Karpenter)
 * @param {boolean} [options.persistentStorage] Enable the Ceph CSI persistent storage
 * @param {string} [options.topology] Topology kind (ALL_IN_ONE, DEDICATED_COMPUTE, DISTRIBUTED)
 * @param {string} [options.flavor] Control plane flavor
 * @param {number} [options.replicationFactor] Control plane replication factor
 * @param {{flavor: string, targetNodeCount: number}} [options.nodeGroup] Initial node group
 * @param {string} [options.zone] Zone ID or name
 * @param {string} [options.networkGroupId] Network group to attach the cluster to
 * @param {number|null} [options.maxCpu] Most vCPUs the worker nodes may total
 * @param {number|null} [options.maxRam] Most RAM, in GB, the worker nodes may total
 * @param {boolean} [options.json] The output is JSON: keep stdout for it
 * @returns {Promise<object>}
 */
export async function k8sCreate(name, orgIdOrName, options = {}) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);

  const body = { name };
  const zoneId = await resolveCreationZoneId(ownerId, options.zone);
  if (zoneId != null) {
    body.zoneId = zoneId;
  }
  if (options.zone != null && zoneId !== options.zone) {
    // The API checks that the name and the ID agree, and names the zone by its name in its errors
    body.zone = options.zone;
  }
  if (options.networkGroupId != null) {
    body.networkGroupId = options.networkGroupId;
  }
  if (options.version != null) {
    body.version = options.version;
  }
  if (options.description != null) {
    body.description = options.description;
  }
  if (options.tags?.length) {
    body.tags = options.tags;
  }

  const features = {};
  if (options.nodeAutoprovisioning) {
    features.nodeAutoprovisioning = true;
  }
  if (options.persistentStorage) {
    features.csi = true;
  }
  if (Object.keys(features).length > 0) {
    body.features = features;
  }

  if (options.maxCpu != null || options.maxRam != null) {
    body.quota = { maxCpuCores: options.maxCpu ?? null, maxRamGb: options.maxRam ?? null };
  }

  body.topologyConfig = await buildTopologyConfig(ownerId, zoneId, options);

  if (options.nodeGroup != null) {
    if (body.topologyConfig.topology === 'ALL_IN_ONE') {
      const warning =
        'The ALL_IN_ONE topology already schedules pods on the control plane VMs: an additional node group is usually unnecessary.';
      // Keep stdout for the JSON output
      if (options.json) {
        Logger.printErrorLine(`[WARN] ${warning}`);
      } else {
        Logger.warn(warning);
      }
    }
    body.nodeGroups = [
      { name: 'default', flavor: options.nodeGroup.flavor, targetNodeCount: options.nodeGroup.targetNodeCount },
    ];
  }

  return createK8sCluster({ ownerId }, body).then(sendToApi);
}

/**
 * The ID of the zone a new cluster goes to, given by ID or by name among the zones of the organisation
 * @param {string} ownerId
 * @param {string} [zone] Zone ID or name, none for the zone a creation naming none uses
 * @returns {Promise<string|undefined>}
 */
async function resolveCreationZoneId(ownerId, zone) {
  if (zone == null || UUID_REGEX.test(zone)) {
    return zone;
  }
  const zones = await listK8sZones({ ownerId }).then(sendToApi);
  const matches = zones.filter((z) => z.name === zone);
  if (matches.length === 0) {
    const names = [...new Set(zones.map((z) => z.name))].sort().join(', ');
    throw new Error(`Unknown zone "${zone}", available zones: ${names || 'none'}`);
  }
  if (matches.length > 1) {
    const ids = matches.map((z) => z.id).join(', ');
    throw new Error(`Several zones are named "${zone}", give the ID of one of them with --zone: ${ids}`);
  }
  return matches[0].id;
}

/**
 * Build the topology configuration of a new cluster. The API needs a flavor and a replication factor: when one is
 * left out, take the smallest one the topology offers, from what the organisation can create in the zone. The API
 * checks the values
 * @param {string} ownerId
 * @param {string} [zoneId] The zone, none for the zone a creation naming none uses
 * @param {{ topology?: string, flavor?: string, replicationFactor?: number }} options
 * @returns {Promise<object>}
 */
async function buildTopologyConfig(ownerId, zoneId, { topology, flavor, replicationFactor }) {
  const resolvedTopology = topology ?? DEFAULT_TOPOLOGY;
  const needsDefaults = resolvedTopology === 'DISTRIBUTED' || flavor == null || replicationFactor == null;
  // The API refuses this read as it would refuse the creation
  const product = needsDefaults
    ? await getK8sTenantProduct({ ownerId }, zoneId != null ? { zone: zoneId } : {}).then(sendToApi)
    : null;
  const offer = product?.topologies?.find((t) => t.topology === resolvedTopology);

  if (resolvedTopology === 'DISTRIBUTED') {
    // The components come from the product: the API checks that none is missing
    const components = Object.fromEntries(
      (offer?.components ?? []).map((componentOffer) => [
        componentOffer.component,
        withDefaults(componentOffer, { flavor, replicationFactor }),
      ]),
    );
    return { topology: resolvedTopology, components };
  }

  return { topology: resolvedTopology, ...withDefaults(offer, { flavor, replicationFactor }) };
}

/**
 * @param {{ availableFlavors?: string[]|null, replicationFactor?: { min: number }|null }} [offer]
 * @param {{ flavor?: string, replicationFactor?: number }} asked
 * @returns {{ flavor?: string, replicationFactor: number }}
 */
function withDefaults(offer, asked) {
  return {
    // The API sorts the flavors by ascending size
    flavor: asked.flavor ?? offer?.availableFlavors?.[0],
    replicationFactor: asked.replicationFactor ?? offer?.replicationFactor?.min ?? 1,
  };
}

/**
 * Wait until a cluster is ACTIVE again, and its node groups ready when they count, printing the changes on the way
 * @param {string} ownerId
 * @param {string} clusterId
 * @param {object} [orgIdOrName] The organisation the user named, to repeat in the suggested commands
 * @param {object} [options]
 * @param {boolean} [options.printChanges] Print the changes, not wanted with a machine-readable output
 * @param {string} [options.operation] What the cluster goes through, to name it in the messages
 * @param {boolean} [options.withNodeGroups] Wait for the node groups too, and stop when one fails: not wanted for the
 *   operations the API runs while a node group deploys or fails
 * @returns {Promise<object>} The cluster
 */
export async function waitForK8sCluster(ownerId, clusterId, orgIdOrName, options = {}) {
  const { printChanges = true, operation = 'deployment', withNodeGroups = true } = options;
  let lastState = null;
  let failedPolls = 0;
  while (true) {
    let cluster;
    try {
      cluster = await send(getK8sCluster({ ownerId, clusterId }), clusterNotFound(clusterId, orgIdOrName));
      failedPolls = 0;
    } catch (error) {
      // The operation goes on without the watch: a poll that fails for a while does not end it
      if (!isTransientError(error)) {
        throw error;
      }
      failedPolls++;
      if (failedPolls >= WATCH_MAX_FAILED_POLLS) {
        const getCommand = `clever k8s get ${clusterId}${formatOrgOption(orgIdOrName)}`;
        throw new Error(
          `Could not get the cluster (${describeTransientError(error)}): the watch stopped, but not the ${operation}, follow it with ${styleText('blue', getCommand)}`,
          { cause: error },
        );
      }
      if (printChanges) {
        Logger.println(
          styleText('yellow', `⚠️  Could not get the cluster (${describeTransientError(error)}), trying again`),
        );
      }
      await new Promise((resolve) => setTimeout(resolve, WATCH_POLL_DELAY_MS));
      continue;
    }
    const nodeGroups = cluster.nodeGroups ?? [];
    const display = styleText('red', `${cluster.name} (${cluster.id})`);

    if (cluster.status === 'FAILED') {
      throw new Error(
        `Cluster ${display} ${operation} failed${formatFailure(cluster.failure)}. ${formatClusterNextStep(cluster, orgIdOrName)}`,
      );
    }
    if (K8S_CLUSTER_DELETION_STATUSES.includes(cluster.status)) {
      // The API deletes a cluster once its operation is over: only the watch stops
      const state = cluster.status === 'DELETED' ? 'was deleted' : 'is being deleted';
      throw new Error(`Cluster ${display} ${state}, the watch stopped`);
    }
    const failedNodeGroup = withNodeGroups ? nodeGroups.find((ng) => ng.status === 'FAILED') : null;
    if (failedNodeGroup != null) {
      throw new Error(formatNodeGroupFailure(cluster, failedNodeGroup, orgIdOrName));
    }
    if (cluster.status === 'ACTIVE' && (!withNodeGroups || nodeGroups.every((ng) => ng.status === 'READY'))) {
      return cluster;
    }

    const state = formatWatchState(cluster, withNodeGroups);
    if (printChanges && state !== lastState) {
      Logger.println(`⏳ ${state}`);
      lastState = state;
    }
    await new Promise((resolve) => setTimeout(resolve, WATCH_POLL_DELAY_MS));
  }
}

/**
 * The HTTP status of a request that failed, none when the API did not answer (network error, timeout)
 * @param {any} error
 * @returns {number|undefined}
 */
export function getErrorStatus(error) {
  // The response is on the error itself, or on the one it wraps (a 404 or a 401 given a message the user can act on)
  for (let current = error; current != null; current = current.cause) {
    if (current.response != null) {
      return current.response.status;
    }
  }
  return undefined;
}

/**
 * Whether a request may succeed when sent again: the API did not answer (network error, timeout), or answered 5xx
 * @param {any} error
 * @returns {boolean}
 */
function isTransientError(error) {
  const status = getErrorStatus(error);
  return status == null || status >= 500;
}

/**
 * A transient error in a few words: the message of the API, its status for a body without one (such as the page of a
 * proxy), or the network error
 * @param {any} error
 * @returns {string}
 */
export function describeTransientError(error) {
  if (error.response == null) {
    return error.message;
  }
  return hasApiMessage(error.responseBody) ? error.message : `HTTP ${error.response.status}`;
}

/**
 * What to do with a failed cluster: resume it, with the force drain policy when nodes would not drain, or delete it
 * again when its deletion failed, which the API does not resume
 * @param {{ id: string, failure?: { operation?: string, step?: string|null }|null }} cluster
 * @param {object} [orgIdOrName]
 * @returns {string}
 */
export function formatClusterNextStep(cluster, orgIdOrName) {
  const org = formatOrgOption(orgIdOrName);
  if (cluster.failure?.operation === 'CLUSTER_DELETE') {
    return formatSuggestion('To delete it again', `clever k8s delete ${cluster.id}${org}`);
  }
  if (cluster.failure?.step === 'DRAIN') {
    return formatSuggestion(
      'To retry the operation that failed and delete the nodes that would not drain anyway',
      `clever k8s resume ${cluster.id} --drain-policy force${org}`,
    );
  }
  return formatSuggestion('To retry the operation that failed', `clever k8s resume ${cluster.id}${org}`);
}

/**
 * Fail when a cluster is deleted, or being deleted: it cannot go through an operation
 * @param {{ id: string, name: string, status: string }} cluster
 * @param {string} action What cannot be done, e.g. "resumed"
 */
export function assertK8sClusterNotDeleted(cluster, action) {
  if (K8S_CLUSTER_DELETION_STATUSES.includes(cluster.status)) {
    const state = cluster.status === 'DELETED' ? 'is deleted' : 'is being deleted';
    throw new Error(
      `Kubernetes cluster ${styleText('blue', `${cluster.name} (${cluster.id})`)} ${state}: it cannot be ${action}`,
    );
  }
}

/**
 * Wait for an operation started on a cluster, or tell how to follow it
 * @param {K8sClusterRef & { cluster: any }} ref
 * @param {object} [orgIdOrName]
 * @param {object} options
 * @param {boolean} options.watch Wait until the cluster is ACTIVE again
 * @param {string} options.operation What the cluster goes through, e.g. "redeployment"
 * @param {string} options.started What the cluster is being, e.g. "redeployed"
 * @param {boolean} [options.withNodeGroups] Wait for the node groups too
 * @returns {Promise<void>}
 */
export async function followK8sOperation(ref, orgIdOrName, { watch, operation, started, withNodeGroups = false }) {
  const display = `${ref.cluster.name} (${ref.clusterId})`;
  if (!watch) {
    const command = `clever k8s get ${ref.clusterId}${formatOrgOption(orgIdOrName)}`;
    Logger.printSuccess(
      `Kubernetes cluster ${styleText('green', display)} is being ${started}, follow it with ${styleText('blue', command)}`,
    );
    return;
  }
  await waitForK8sCluster(ref.ownerId, ref.clusterId, orgIdOrName, { operation, withNodeGroups });
  Logger.printSuccess(`Kubernetes cluster ${styleText('green', display)} is ACTIVE`);
}

/**
 * @param {{ message: string, operation: string, step?: string|null, occurredAt?: string }} failure
 * @param {boolean} [withDate]
 * @returns {string}
 */
function describeFailure(failure, withDate = false) {
  const context = [failure.operation, failure.step, withDate ? failure.occurredAt : null].filter(Boolean).join(', ');
  return `${failure.message.replace(/\.$/, '')} (${context})`;
}

/**
 * @param {{ message: string, operation: string, step?: string|null }|null} [failure]
 * @returns {string}
 */
function formatFailure(failure) {
  return failure == null ? '' : `: ${describeFailure(failure)}`;
}

/**
 * The last failure of a cluster or a node group, with its date
 * @param {{ message: string, operation: string, step?: string|null, occurredAt: string }} failure
 * @returns {string}
 */
export function formatLastFailure(failure) {
  return `${styleText('red', '✗ Last failure:')} ${describeFailure(failure, true)}`;
}

/**
 * Why a node group failed, and what to do next
 * @param {{ id: string, status: string, failure?: any }} cluster
 * @param {{ id: string, name: string, failure?: any }} nodeGroup
 * @param {object} [orgIdOrName]
 * @returns {string}
 */
export function formatNodeGroupFailure(cluster, nodeGroup, orgIdOrName) {
  const failure = `Node group ${styleText('red', nodeGroup.name)} failed${formatFailure(nodeGroup.failure)}`;
  const undrained = nodeGroup.failure?.undrainedNodes ?? [];
  const names = undrained.length > 0 ? ` These nodes would not drain: ${undrained.map((n) => n.name).join(', ')}.` : '';
  // The next step of a FAILED cluster is printed with the cluster
  const nextStep =
    cluster.status === 'FAILED'
      ? 'Its cluster is FAILED, which comes first.'
      : formatNodeGroupNextStep(cluster, nodeGroup, orgIdOrName);
  return `${failure}.${names} ${nextStep}`;
}

/**
 * What to do with a failed node group. While its cluster is not ACTIVE, the API changes no node group and the platform
 * retries none: the cluster comes first. Otherwise the platform retries it, unless some of its nodes would not drain,
 * which needs the force drain policy
 * @param {{ id: string, status: string, failure?: any }} cluster
 * @param {{ id: string, failure?: any }} nodeGroup
 * @param {object} [orgIdOrName]
 * @returns {string}
 */
export function formatNodeGroupNextStep(cluster, nodeGroup, orgIdOrName) {
  if (cluster.status === 'FAILED') {
    return `Its cluster is FAILED. ${formatClusterNextStep(cluster, orgIdOrName)}`;
  }
  const org = formatOrgOption(orgIdOrName);
  // Until its cluster is ACTIVE again, the operation of the cluster drives the node group, and the API changes none
  if (cluster.status !== 'ACTIVE') {
    const command = `clever k8s get ${cluster.id}${org}`;
    return `Its cluster is ${cluster.status}, follow it with ${styleText('blue', command)}`;
  }
  if ((nodeGroup.failure?.undrainedNodes ?? []).length > 0) {
    const command = `clever k8s nodegroups update ${cluster.id} ${nodeGroup.id} --drain-policy force${org}`;
    return formatSuggestion('To delete the nodes that would not drain anyway', command);
  }
  const command = `clever k8s nodegroups get ${cluster.id} ${nodeGroup.id}${org}`;
  return `The platform retries it, follow it with ${styleText('blue', command)}`;
}

/**
 * @param {object} cluster
 * @param {boolean} withNodeGroups Show the node groups: not when they are not waited for, as a failure they keep while
 *   the operation retries them would read as the failure of the operation
 * @returns {string}
 */
function formatWatchState(cluster, withNodeGroups) {
  const parts = [`Cluster status: ${styleText('yellow', cluster.status)}`];
  if (cluster.waiting != null) {
    parts.push(`waiting for ${cluster.waiting.dependency} (${cluster.waiting.attempts} attempts)`);
  }
  for (const ng of withNodeGroups ? (cluster.nodeGroups ?? []) : []) {
    const failure = ng.failure != null ? `, ${ng.failure.message}` : '';
    parts.push(`node group ${ng.name}: ${ng.status} (${ng.currentNodeCount}/${ng.targetNodeCount}${failure})`);
  }
  return parts.join(', ');
}

/**
 * List the Kubernetes clusters of an organisation, the deleted ones excluded (the API leaves them out)
 * @param {string} orgIdOrName The organisation ID or name
 * @returns {Promise<object[]>}
 */
export async function k8sList(orgIdOrName) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
  return listK8sClusters({ ownerId }).then(sendToApi);
}

/**
 * The zone names of an organisation, by zone ID
 * @param {string} ownerId
 * @returns {Promise<Map<string, string>>}
 */
export async function k8sGetZoneNames(ownerId) {
  const zones = await listK8sZones({ ownerId }).then(sendToApi);
  return new Map(zones.map((zone) => [zone.id, zone.name]));
}

/**
 * The zones the personal space may create clusters in, for the completion of --zone, which cannot know --org: a name
 * when it is unique, the IDs otherwise, as the API refuses a name shared by several zones. None when the call fails,
 * so that a completion never prints an error
 * @returns {Promise<string[]>}
 */
export async function k8sListZonesForCompletion() {
  try {
    const ownerId = await getOwnerIdFromOrgIdOrName(undefined);
    const zones = await listK8sZones({ ownerId }).then(sendToApi);
    const nameCounts = Map.groupBy(zones, (zone) => zone.name);
    return zones.map((zone) => (nameCounts.get(zone.name).length === 1 ? zone.name : zone.id)).sort();
  } catch {
    return [];
  }
}

/**
 * The names of the node groups of a cluster, deleted ones included, by node group ID
 * @param {string} ownerId
 * @param {string} clusterId
 * @returns {Promise<Map<string, string>>}
 */
async function getNodeGroupNames(ownerId, clusterId) {
  // Without a status, the API leaves the deleted node groups out: ask for them apart
  const [nodeGroups, deletedNodeGroups] = await Promise.all([
    listK8sNodeGroups({ ownerId, clusterId }).then(sendToApi),
    listK8sNodeGroups({ ownerId, clusterId }, { status: ['DELETED'] }).then(sendToApi),
  ]);
  return new Map([...nodeGroups, ...deletedNodeGroups].map((ng) => [ng.id, ng.name]));
}

/**
 * Get a kubeconfig of a Kubernetes cluster, with a new client certificate
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {object} [orgIdOrName] The organisation the user named, to repeat in the suggested command
 * @param {object} [options]
 * @param {'public'|'network-group'} [options.endpoint] The API server address it points at, the public one by default
 * @param {string} [options.validity] How long the certificate is valid, as an ISO 8601 duration: check the answer with
 *   `assertK8sCredentialValidity()`
 * @param {number} [options.timeoutMs] How long to wait for the whole answer, the default of the API client when absent
 * @returns {Promise<string>} The kubeconfig.yaml content
 */
export async function k8sGetKubeconfig(ref, orgIdOrName, { endpoint, validity, timeoutMs } = {}) {
  const queryParams = {};
  if (endpoint != null) {
    queryParams.type = KUBECONFIG_ENDPOINTS[endpoint];
  }
  if (validity != null) {
    queryParams.validity = validity;
  }
  // Not the timeout of the API client, which stops at the headers of the answer
  const signal = timeoutMs != null ? AbortSignal.timeout(timeoutMs) : undefined;
  try {
    const request = getK8sKubeconfig(ref, queryParams).then((requestParams) => ({ ...requestParams, signal }));
    return await send(request, ref.notFound);
  } catch (error) {
    if (signal?.aborted) {
      throw new Error(`The API did not answer within ${timeoutMs / 1000} seconds`, { cause: error });
    }
    if (error.responseBody?.code === 'clever.kubernetes.kubeconfig-unavailable') {
      const getCommand = `clever k8s get ${ref.clusterId}${formatOrgOption(orgIdOrName)}`;
      throw new Error(`${error.message}, check its status with ${styleText('blue', getCommand)}`, { cause: error });
    }
    const networkError = describeNetworkError(error);
    throw networkError != null ? new Error(`${error.message} (${networkError})`, { cause: error }) : error;
  }
}

/**
 * Why fetch() failed, as it only says "fetch failed" by itself
 * @param {any} error
 * @returns {string|undefined} The code of a system error such as ECONNREFUSED, or the message of undici, whose codes tell
 *   less. None for the other errors
 */
function describeNetworkError(error) {
  if (error.message !== 'fetch failed' || error.cause == null) {
    return undefined;
  }
  // With a proxy, undici wraps the actual error
  let { cause } = error;
  while (cause.cause != null) {
    cause = cause.cause;
  }
  const isSystemError = typeof cause.code === 'string' && !cause.code.startsWith('UND_ERR_');
  return isSystemError ? cause.code : cause.message;
}

/**
 * Fail when a certificate is valid longer than asked: an API that does not know this parameter yet ignores it, and
 * returns a long-lived certificate. Both dates come from the certificate, as the clock of this machine may be wrong
 * @param {{ startDate: Date, expirationDate: Date }} credential Validity of the certificate
 * @param {string} validity The ISO 8601 duration asked
 * @param {K8sClusterRef} ref The resolved cluster
 */
export function assertK8sCredentialValidity({ startDate, expirationDate }, validity, ref) {
  const lifetime = expirationDate.getTime() - startDate.getTime();
  if (lifetime > durationInSeconds(validity) * 1000 + CREDENTIAL_VALIDITY_TOLERANCE_MS) {
    const command = `clever k8s get-kubeconfig ${ref.clusterId} --org ${ref.ownerId}`;
    throw new Error(
      `The API returned a certificate valid until ${expirationDate.toISOString()} instead of the short-lived one asked (${validity}): it does not support them yet. The certificate was discarded, get a kubeconfig with a long-lived one with ${styleText('blue', command)}`,
    );
  }
}

/**
 * Update a Kubernetes cluster
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {object} updates Patch fields (name, description, features, topologyConfig, quota)
 * @returns {Promise<object>}
 */
export async function k8sUpdate(ref, updates) {
  return send(updateK8sCluster(ref, updates), ref.notFound);
}

/**
 * Delete a kubernetes cluster
 * @param {K8sClusterRef} ref The resolved cluster
 * @returns {Promise<object>} The cluster, being deleted
 */
export async function k8sDelete(ref) {
  return send(deleteK8sCluster(ref), ref.notFound);
}

/**
 * Resume a failed Kubernetes cluster: the API retries the operation that failed
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {'STRICT'|'FORCE'} [drainPolicy]
 * @returns {Promise<object>} The cluster
 */
export async function k8sResume(ref, drainPolicy) {
  return send(resumeK8sCluster(ref, drainPolicy != null ? { drainPolicy } : {}), ref.notFound);
}

/**
 * Redeploy a Kubernetes cluster: the API replaces its control plane, then its worker nodes
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {'STRICT'|'FORCE'} [drainPolicy]
 * @returns {Promise<object>} The cluster
 */
export async function k8sRedeploy(ref, drainPolicy) {
  return send(redeployK8sCluster(ref, drainPolicy != null ? { drainPolicy } : {}), ref.notFound);
}

/**
 * Reconcile the components Clever Cloud manages in a Kubernetes cluster
 * @param {K8sClusterRef} ref The resolved cluster
 * @returns {Promise<object>} The cluster
 */
export async function k8sReconcile(ref) {
  return send(reconcileK8sPlugins(ref), ref.notFound);
}

/**
 * Get the Kubernetes quota of an organisation
 * @param {object} [orgIdOrName] The organisation ID or name
 * @returns {Promise<object>} The quota payload (id, tenantId, tags, quotas)
 */
export async function k8sGetQuota(orgIdOrName) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
  return getK8sQuota({ ownerId }).then(sendToApi);
}

/**
 * List the current Kubernetes usage items of an organisation
 * @param {object} [orgIdOrName] The organisation ID or name
 * @returns {Promise<object[]>} The list of cluster usage items
 */
export async function k8sListUsage(orgIdOrName) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
  return listK8sUsage({ ownerId }).then(sendToApi);
}

/**
 * List the events of a Kubernetes cluster: status changes, items and node lifecycle, newest first
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {number} [limit] Max number of events to return
 * @param {boolean} [withNodeGroupNames] Also get the names of the node groups the events name by ID
 * @returns {Promise<{ events: object[], nodeGroupNames: Map<string, string> }>}
 */
export async function k8sListEvents(orgIdOrName, clusterIdOrName, limit, withNodeGroupNames = false) {
  const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
  const queryParams = limit != null ? { limit } : {};
  const events = await send(listK8sEvents(ref, queryParams), ref.notFound);
  // The names only make the events easier to read: without them, the node groups are shown by ID
  const nodeGroupNames = withNodeGroupNames
    ? await getNodeGroupNames(ref.ownerId, ref.clusterId).catch(() => new Map())
    : new Map();
  return { events, nodeGroupNames };
}

/**
 * List the node groups of a Kubernetes cluster
 * @param {K8sClusterRef} ref The resolved cluster
 * @returns {Promise<object[]>}
 */
export async function k8sListNodeGroups(ref) {
  return send(listK8sNodeGroups(ref), ref.notFound);
}

/**
 * Create a node group on a Kubernetes cluster
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {object} options
 * @param {string} options.name Node group name
 * @param {string} options.flavor Node flavor (2XS..XL)
 * @param {number} options.targetNodeCount Target node count
 * @param {string} [options.description]
 * @param {string} [options.tag]
 * @param {Array<[string, string]>} [options.labels] Kubernetes labels, as key and value
 * @param {Array<{ key: string, value?: string, effect: string }>} [options.taints] Kubernetes taints
 * @returns {Promise<object>}
 */
export async function k8sCreateNodeGroup(orgIdOrName, clusterIdOrName, options) {
  const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);

  const body = { name: options.name, flavor: options.flavor, targetNodeCount: options.targetNodeCount };
  if (options.description != null) {
    body.description = options.description;
  }
  if (options.tag != null) {
    body.tag = options.tag;
  }
  if (options.labels?.length) {
    body.labels = Object.fromEntries(options.labels);
  }
  if (options.taints?.length) {
    body.taints = options.taints;
  }

  return send(createK8sNodeGroup(ref, body), ref.notFound);
}

/**
 * Update a node group on a Kubernetes cluster
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {string} nodeGroupIdOrName The node group ID or name
 * @param {object} updates Patch fields (name, targetNodeCount, description, tag, drainPolicy)
 * @returns {Promise<object>}
 */
export async function k8sUpdateNodeGroup(orgIdOrName, clusterIdOrName, nodeGroupIdOrName, updates) {
  const {
    ownerId,
    clusterId,
    nodeGroupId,
    nodeGroup: current,
  } = await k8sGetNodeGroupRef(orgIdOrName, clusterIdOrName, nodeGroupIdOrName);

  // The API needs the name and the target node count in every update
  const body = { name: current.name, targetNodeCount: current.targetNodeCount, ...updates };

  return send(updateK8sNodeGroup({ ownerId, clusterId, nodeGroupId }, body), nodeGroupNotFound(nodeGroupId));
}

/**
 * Delete a node group from a Kubernetes cluster
 * @param {{ ownerId: string, clusterId: string, nodeGroupId: string }} ref The resolved node group
 * @returns {Promise<object>} The node group, being deleted
 */
export async function k8sDeleteNodeGroup(ref) {
  return send(deleteK8sNodeGroup(ref), nodeGroupNotFound(ref.nodeGroupId));
}

/**
 * Resolve a node group of a Kubernetes cluster and get its details
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {string} nodeGroupIdOrName The node group ID or name
 * @returns {Promise<K8sClusterRef & { nodeGroupId: string, nodeGroup: any }>}
 */
export async function k8sGetNodeGroupRef(orgIdOrName, clusterIdOrName, nodeGroupIdOrName) {
  const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
  const nodeGroupId = await resolveNodeGroupId(ref, nodeGroupIdOrName);
  const nodeGroup = await send(getK8sNodeGroup({ ...ref, nodeGroupId }), nodeGroupNotFound(nodeGroupId));
  return { ...ref, nodeGroupId, nodeGroup };
}

/**
 * List the nodes of a node group, newest first
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {string} nodeGroupIdOrName The node group ID or name
 * @param {string[]} [statuses] The statuses of the nodes to list, all but DELETED when absent
 * @returns {Promise<object[]>}
 */
export async function k8sListNodeGroupNodes(orgIdOrName, clusterIdOrName, nodeGroupIdOrName, statuses) {
  const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
  const nodeGroupId = await resolveNodeGroupId(ref, nodeGroupIdOrName);
  return send(
    listK8sNodeGroupNodes({ ...ref, nodeGroupId }, statuses != null ? { status: statuses } : {}),
    nodeGroupNotFound(nodeGroupId),
  );
}

/**
 * @param {string} nodeGroupIdOrName
 * @returns {string}
 */
function nodeGroupNotFound(nodeGroupIdOrName) {
  return `No node group ${styleText('red', nodeGroupIdOrName)} in this Kubernetes cluster`;
}

// `node_group_<ULID>` today; the API is moving to `nodeGroup_<UUID>`, and either prefix can carry either body
const NODE_GROUP_ID_REGEX =
  /^(node_group|nodeGroup)_([0-9A-HJ-NP-TV-Z]{26}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/**
 * Resolve a node group ID from either an ID or a name (scoped to a cluster)
 * @param {K8sClusterRef} ref The resolved cluster
 * @param {string} nodeGroupIdOrName
 * @returns {Promise<string>}
 */
async function resolveNodeGroupId(ref, nodeGroupIdOrName) {
  if (NODE_GROUP_ID_REGEX.test(nodeGroupIdOrName)) {
    return nodeGroupIdOrName;
  }
  const list = await send(listK8sNodeGroups(ref), ref.notFound);
  const matches = list.filter((ng) => ng.name === nodeGroupIdOrName);
  if (matches.length === 0) {
    throw new Error(nodeGroupNotFound(nodeGroupIdOrName));
  }
  if (matches.length > 1) {
    throw ambiguousNameError(nodeGroupIdOrName, matches);
  }
  return matches[0].id;
}

/**
 * Compare two Kubernetes versions (`1.36`), numerically on each part
 * @param {string} a
 * @param {string} b
 * @returns {number} Negative when a is older than b, positive when newer, 0 when equal
 */
function compareK8sVersions(a, b) {
  const [aParts, bParts] = [a, b].map((version) => version.split('.').map(Number));
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const diff = (aParts[i] ?? 0) - (bParts[i] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

/**
 * Check a Kubernetes cluster version against available upgrades, and offer to update it, as the operators do
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {string} format The output format
 * @param {boolean} [workers] Also report the kubelet versions the nodes run
 * @returns {Promise<void>}
 */
export async function k8sCheckVersion(orgIdOrName, clusterIdOrName, format, workers = false) {
  if (format === 'json') {
    const ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
    Logger.printJson(await send(getK8sVersionCheck(ref, workers ? { workers: true } : {}), ref.notFound));
    return;
  }

  const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
  const { clusterId, cluster } = ref;
  const name = cluster.name;
  if (K8S_CLUSTER_DELETION_STATUSES.includes(cluster.status)) {
    const state = cluster.status === 'DELETED' ? 'is deleted' : 'is being deleted';
    Logger.println(`${styleText('red', name)} ${state}: it cannot be upgraded`);
    return;
  }
  const versions = await send(getK8sVersionCheck(ref, workers ? { workers: true } : {}), ref.notFound);

  if (!versions.needUpdate) {
    Logger.printSuccess(`${styleText('green', name)} is up-to-date (${styleText('green', versions.installed)})`);
  } else {
    Logger.println(dedent`
      🔄 An upgrade is available for ${styleText('yellow', name)}
         • Installed version: ${styleText('yellow', versions.installed)}
         • Latest version: ${styleText('green', versions.latest)}
    `);
  }
  if (workers) {
    printWorkerVersions(versions);
  }

  const org = formatOrgOption(orgIdOrName);
  // The API reports the workers of ACTIVE clusters only
  if (cluster.status === 'ACTIVE' && versions.workersInSync === false) {
    const command = `clever k8s version update ${clusterId} --scope workers${org}`;
    Logger.println();
    Logger.println(formatSuggestion(`To bring the workers to ${versions.installed}`, command));
  }
  if (cluster.status === 'FAILED') {
    Logger.println();
    Logger.println(`The cluster is FAILED: it cannot be upgraded. ${formatClusterNextStep(cluster, orgIdOrName)}`);
    return;
  }
  if (!versions.needUpdate) {
    return;
  }
  Logger.println();

  if (cluster.status !== 'ACTIVE') {
    Logger.println(`The cluster is ${cluster.status}: an upgrade can start once it is ACTIVE`);
    return;
  }

  const command = `clever k8s version update ${clusterId} --target ${versions.latest}${org}`;
  if (AI_AGENT != null || !process.stdin.isTTY) {
    Logger.println(formatSuggestion('To update it', command));
    return;
  }

  // No by default: an upgrade replaces every node and cannot be undone
  const upgrade = await ask(`Do you want to update it to ${styleText('green', versions.latest)} now?`, false);
  if (!upgrade) {
    Logger.println(formatSuggestion('To update it later', command));
    return;
  }

  await send(updateK8sVersion(ref, { targetVersion: versions.latest }), ref.notFound);
  Logger.printSuccess(`${styleText('green', name)} is upgrading to ${styleText('green', versions.latest)}…`);
}

/**
 * @param {{ installed: string, workerVersions?: Record<string, number>|null, workersInSync?: boolean|null }} versions
 */
function printWorkerVersions(versions) {
  if (versions.workerVersions == null) {
    Logger.println(
      '   • Worker versions: unknown, the cluster is not ACTIVE, has no worker node (the control plane nodes of ALL_IN_ONE are not counted), or did not answer',
    );
    return;
  }
  const tally = Object.entries(versions.workerVersions)
    .map(([version, count]) => `${version} (${count} node${count > 1 ? 's' : ''})`)
    .join(', ');
  const sync = versions.workersInSync ? styleText('green', 'in sync') : styleText('red', 'not in sync');
  Logger.println(`   • Worker versions: ${tally || 'no node'}, ${sync} with ${versions.installed}`);
}

/**
 * Update a Kubernetes cluster version
 * @param {object} orgIdOrName The organisation ID or name
 * @param {K8sClusterIdOrName} clusterIdOrName The cluster ID or name
 * @param {string} [askedVersion] The target version; prompts from the newer versions when omitted
 * @param {object} [options]
 * @param {'ALL'|'CONTROL_PLANE'|'WORKERS'} [options.scope] Which part of the cluster to upgrade
 * @param {'STRICT'|'FORCE'} [options.drainPolicy] What to do with a node whose pods will not leave
 * @returns {Promise<void>}
 */
export async function k8sUpdateVersion(orgIdOrName, clusterIdOrName, askedVersion, options = {}) {
  const ref = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
  const name = styleText('green', ref.cluster.name);
  const workersOnly = options.scope === 'WORKERS';
  // For the workers, also ask which version they run: their nodes are replaced even when they run it already
  const versions = await send(getK8sVersionCheck(ref, workersOnly ? { workers: true } : {}), ref.notFound);

  let targetVersion = askedVersion;
  if (targetVersion == null && workersOnly) {
    // The workers can only move to the version the control plane runs
    targetVersion = versions.installed;
  }
  if (targetVersion == null) {
    const newerVersions = versions.available
      .filter((version) => compareK8sVersions(version, versions.installed) > 0)
      .sort((a, b) => compareK8sVersions(b, a));
    if (newerVersions.length === 0) {
      Logger.printSuccess(`${name} is up-to-date (${styleText('green', versions.installed)})`);
      return;
    }
    targetVersion = await selectAnswer(
      `Which version do you want to update ${styleText('blue', ref.cluster.name)} to, current is ${styleText('blue', versions.installed)}?`,
      newerVersions,
      'Use --target <version> to update directly.',
    );
  }

  if (versions.installed === targetVersion && !workersOnly) {
    Logger.printSuccess(`${name} is already at version ${styleText('green', targetVersion)}`);
    return;
  }

  const body = { targetVersion };
  if (options.scope != null) {
    body.scope = options.scope;
  }
  if (options.drainPolicy != null) {
    body.drainPolicy = options.drainPolicy;
  }
  await send(updateK8sVersion(ref, body), ref.notFound);
  const target = styleText('green', targetVersion);
  // The API carries out a downgrade: do not call it an upgrade
  const move = compareK8sVersions(targetVersion, versions.installed) < 0 ? 'moving' : 'upgrading';
  const follow = `follow it with ${styleText('blue', `clever k8s get ${ref.clusterId}${formatOrgOption(orgIdOrName)}`)}`;
  switch (options.scope) {
    case 'CONTROL_PLANE':
      Logger.printSuccess(`The control plane of ${name} is ${move} to ${target}, ${follow}`);
      break;
    case 'WORKERS':
      if (versions.workersInSync === true) {
        Logger.printSuccess(`The workers of ${name} already run ${target}: their nodes are being replaced, ${follow}`);
      } else {
        Logger.printSuccess(`The workers of ${name} are upgrading to ${target}, ${follow}`);
      }
      break;
    default:
      Logger.printSuccess(`${name} is ${move} to ${target}, ${follow}`);
  }
}

/**
 * Suggest a command that changes something: an AI agent must get the user's approval first
 * @param {string} purpose What the command does, e.g. "To update it"
 * @param {string} command
 * @returns {string}
 */
function formatSuggestion(purpose, command) {
  const approval = AI_AGENT != null ? ', once the user has agreed' : '';
  return `${purpose}${approval}: ${styleText('blue', command)}`;
}
