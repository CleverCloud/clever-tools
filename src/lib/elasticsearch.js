import {
  getElasticsearchCluster,
  getElasticsearchCredentials,
  getElasticsearchPlans,
  getElasticsearchVersions,
  listElasticsearchClusters,
} from '../clever-client/elasticsearch.js';
import { formatBorderedTable } from '../format-table.js';
import { getOwnerIdFromOrgIdOrName } from '../models/ids-resolver.js';
import { sendToApi } from '../models/send-to-api.js';
import { ambiguousNameError } from './ambiguous-name-error.js';
import { styleText } from './style-text.js';

const MB_PER_GIB = 1024;

/**
 * @typedef {object} ElasticsearchPlan
 * @property {string} name
 * @property {number} cpu
 * @property {number} memoryMB
 * @property {number} diskMB
 */

/**
 * @typedef {object} ElasticsearchVersion
 * @property {number} major
 * @property {number} minor
 * @property {number} patch
 */

/**
 * List the plans of the catalogue, the size of each node of a cluster
 * @returns {Promise<Array<ElasticsearchPlan>>}
 */
export function esListPlans() {
  return getElasticsearchPlans().then(sendToApi);
}

/**
 * List the versions of the catalogue
 * @returns {Promise<Array<ElasticsearchVersion>>}
 */
export function esListVersions() {
  return getElasticsearchVersions().then(sendToApi);
}

/**
 * @param {number} megabytes
 * @returns {string}
 */
function formatGib(megabytes) {
  return `${megabytes / MB_PER_GIB} GiB`;
}

/**
 * Format the plans of the catalogue as a table, with memory and disk in GiB
 * @param {Array<ElasticsearchPlan>} plans
 * @returns {string}
 */
export function formatEsPlans(plans) {
  const rows = plans.map((plan) => [plan.name, plan.cpu, formatGib(plan.memoryMB), formatGib(plan.diskMB)]);
  return formatBorderedTable([['NAME', 'CPU', 'MEMORY', 'DISK'], ...rows]);
}

/**
 * @param {ElasticsearchVersion} version
 * @returns {string} The version as `major.minor.patch`
 */
export function formatEsVersion(version) {
  return `${version.major}.${version.minor}.${version.patch}`;
}

/**
 * @typedef {object} ElasticsearchCluster
 * @property {string} id
 * @property {string} name
 * @property {string} ownerId
 * @property {string} creationDate
 * @property {string} username
 * @property {ElasticsearchVersion} version
 * @property {string} networkGroupId
 * @property {'SYSTEM_CREATED'|'USER_PROVIDED'} networkGroupOrigin
 * @property {'provisioning'|'deploying'|'deployed'|'failed'|'halted'|'deleting'} deploymentStatus
 * @property {Array<{ id: string, plan: ElasticsearchPlan }>} nodes
 */

/**
 * @typedef {{ clusterId: string } | { clusterName: string }} ElasticsearchClusterIdOrName
 */

/**
 * List the clusters of an owner
 * @param {string} ownerId
 * @returns {Promise<Array<ElasticsearchCluster>>}
 */
export function esListClusters(ownerId) {
  return listElasticsearchClusters({ ownerId }).then(sendToApi);
}

/**
 * Find a cluster by its ID, or by its name in the clusters of the owner
 * @param {string} ownerId
 * @param {ElasticsearchClusterIdOrName} clusterIdOrName
 * @throws {Error} If no cluster, or several clusters, have this name
 * @returns {Promise<ElasticsearchCluster>}
 */
export async function esFindCluster(ownerId, clusterIdOrName) {
  if ('clusterId' in clusterIdOrName) {
    return getElasticsearchCluster({ ownerId, clusterId: clusterIdOrName.clusterId }).then(sendToApi);
  }

  const { clusterName } = clusterIdOrName;
  const clusters = await esListClusters(ownerId);
  const matches = clusters.filter((cluster) => cluster.name === clusterName);

  if (matches.length === 0) {
    throw new Error(`No Elasticsearch cluster found with the name ${styleText('red', clusterName)}`);
  }
  if (matches.length > 1) {
    throw ambiguousNameError(
      clusterName,
      matches.map((cluster) => ({ name: cluster.name, id: cluster.id, details: cluster.deploymentStatus })),
    );
  }
  return matches[0];
}

/**
 * Resolve the owner and find a cluster by its ID or name
 * @param {{ orga_id: string } | { orga_name: string } | undefined} orgIdOrName
 * @param {ElasticsearchClusterIdOrName} clusterIdOrName
 * @returns {Promise<{ ownerId: string, cluster: ElasticsearchCluster }>}
 */
export async function esResolveCluster(orgIdOrName, clusterIdOrName) {
  const ownerId = await getOwnerIdFromOrgIdOrName(orgIdOrName);
  const cluster = await esFindCluster(ownerId, clusterIdOrName);
  return { ownerId, cluster };
}

/**
 * Get the credentials of the user of a cluster, reserved to the Admin role
 * @param {string} ownerId
 * @param {string} clusterId
 * @returns {Promise<{ username: string, password: string }>}
 */
export async function esGetCredentials(ownerId, clusterId) {
  try {
    return await getElasticsearchCredentials({ ownerId, clusterId }).then(sendToApi);
  } catch (error) {
    if (error?.response?.status === 403) {
      throw new Error('Reading the credentials of a cluster requires the Admin role in its organisation', {
        cause: error,
      });
    }
    throw error;
  }
}

const STATUS_COLORS = {
  deployed: 'green',
  provisioning: 'yellow',
  deploying: 'yellow',
  failed: 'red',
  halted: 'red',
  deleting: 'grey',
};

/**
 * @param {ElasticsearchCluster['deploymentStatus']} status
 * @returns {string} The status, coloured according to its meaning
 */
export function formatEsStatus(status) {
  const color = STATUS_COLORS[status];
  return color != null ? styleText(color, status) : status;
}

/**
 * @param {ElasticsearchCluster} cluster
 * @returns {string} The number of nodes and their plan, for example `3 × M`
 */
export function formatEsNodes(cluster) {
  const plan = cluster.nodes[0]?.plan.name;
  return plan != null ? `${cluster.nodes.length} × ${plan}` : '0';
}

/**
 * Format the clusters as a table
 * @param {Array<ElasticsearchCluster>} clusters
 * @returns {string}
 */
export function formatEsClusters(clusters) {
  const rows = clusters.map((cluster) => [
    cluster.name,
    cluster.id,
    formatEsStatus(cluster.deploymentStatus),
    formatEsVersion(cluster.version),
    formatEsNodes(cluster),
  ]);
  return formatBorderedTable([['NAME', 'ID', 'STATUS', 'VERSION', 'NODES'], ...rows]);
}

/**
 * Format a cluster as a two columns table
 * @param {ElasticsearchCluster} cluster
 * @param {string} [password] Added to the table when given
 * @returns {string}
 */
export function formatEsCluster(cluster, password) {
  const rows = [
    ['Name', cluster.name],
    ['ID', cluster.id],
    ['Status', formatEsStatus(cluster.deploymentStatus)],
    ['Version', formatEsVersion(cluster.version)],
    ['Nodes', formatEsNodes(cluster)],
    ['Network Group', cluster.networkGroupId],
    ['Username', cluster.username],
    ['Created', cluster.creationDate],
  ];
  if (password != null) {
    rows.push(['Password', password]);
  }
  return formatBorderedTable([['FIELD', 'VALUE'], ...rows]);
}
