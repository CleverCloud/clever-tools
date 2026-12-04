import { getElasticsearchPlans, getElasticsearchVersions } from '../clever-client/elasticsearch.js';
import { formatBorderedTable } from '../format-table.js';
import { sendToApi } from '../models/send-to-api.js';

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
