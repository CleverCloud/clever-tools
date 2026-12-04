import { getElasticsearchPlans } from '../clever-client/elasticsearch.js';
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
 * List the plans of the catalogue, the size of each node of a cluster
 * @returns {Promise<Array<ElasticsearchPlan>>}
 */
export function esListPlans() {
  return getElasticsearchPlans().then(sendToApi);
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
