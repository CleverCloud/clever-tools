import {
  getElasticsearchPlans,
  getElasticsearchVersions,
  listElasticsearchClusters,
} from '../clever-client/elasticsearch.js';
import { formatBorderedTable } from '../format-table.js';
import { sendToApi } from '../models/send-to-api.js';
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
 * List the clusters of an owner
 * @param {string} ownerId
 * @returns {Promise<Array<ElasticsearchCluster>>}
 */
export function esListClusters(ownerId) {
  return listElasticsearchClusters({ ownerId }).then(sendToApi);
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
