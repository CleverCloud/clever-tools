import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { k8sListEvents } from '../../lib/k8s.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sActivityCommand = defineCommand({
  description: 'Show recent events of a Kubernetes cluster: status changes, items and node lifecycle',
  since: '4.9.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
    limit: defineOption({
      name: 'limit',
      schema: z.coerce.number().int().default(50),
      description: 'Number of events to fetch',
      placeholder: 'limit',
    }),
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { format, org: orgIdOrName, limit } = options;
    const { events, nodeGroupNames } = await k8sListEvents(orgIdOrName, clusterIdOrName, limit, format !== 'json');

    switch (format) {
      case 'json':
        Logger.printJson(events);
        break;
      case 'human':
      default:
        if (events.length === 0) {
          Logger.println('🔎 No event found');
          return;
        }
        console.table(events.map((event) => formatEvent(event, nodeGroupNames)));
        break;
    }
  },
});

/**
 * @param {object} event An event of the cluster, told apart by its `event` field
 * @param {Map<string, string>} nodeGroupNames The node group names, by ID
 * @returns {{ Date: string, Event: string, Subject: string, Status: string, Detail: string }}
 */
function formatEvent(event, nodeGroupNames) {
  const date = formatDate(event.date);
  switch (event.event) {
    case 'CLUSTER_STATUS':
      return {
        Date: date,
        Event: 'Cluster',
        Subject: '-',
        Status: event.status,
        Detail: event.failure?.message ?? '-',
      };
    case 'CLUSTER_ITEM':
      return {
        Date: date,
        Event: event.itemType,
        Subject: formatItemSubject(event, nodeGroupNames),
        Status: event.status,
        Detail: '-',
      };
    case 'NODE_LIFECYCLE':
      return {
        Date: date,
        Event: 'Node',
        Subject: `${event.nodeName ?? event.nodeId} (${event.flavor}${formatNodeGroup(event.nodeGroupId, nodeGroupNames)})`,
        Status: event.status,
        Detail: event.failure?.message ?? '-',
      };
    default:
      return { Date: date, Event: event.event ?? '-', Subject: '-', Status: event.status ?? '-', Detail: '-' };
  }
}

/**
 * What an item is, by its data: a plugin and its version, a node group name. The item ID otherwise, as the data of a
 * deleted item is gone
 * @param {{ id: string, data?: any }} event
 * @param {Map<string, string>} nodeGroupNames
 * @returns {string}
 */
function formatItemSubject(event, nodeGroupNames) {
  const data = event.data;
  if (data?.type === 'PluginDataView') {
    return `${data.name} ${data.version}`;
  }
  if (data?.type === 'NodeGroupDataView') {
    return nodeGroupNames.get(data.id) ?? data.id;
  }
  return data?.name ?? event.id;
}

/**
 * @param {string} [nodeGroupId]
 * @param {Map<string, string>} nodeGroupNames
 * @returns {string}
 */
function formatNodeGroup(nodeGroupId, nodeGroupNames) {
  if (nodeGroupId == null) {
    return '';
  }
  return `, node group ${nodeGroupNames.get(nodeGroupId) ?? nodeGroupId}`;
}

function formatDate(iso) {
  if (iso == null) {
    return '-';
  }
  return `${iso.slice(0, 19).replace('T', ' ')}Z`;
}
