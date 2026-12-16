import { defineCommand } from '../../lib/define-command.js';
import {
  formatClusterNextStep,
  formatFeatureState,
  formatOrgOption,
  K8S_CLUSTER_DELETION_STATUSES,
  k8sGetClusterRef,
  k8sGetZoneNames,
} from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { formatTags } from '../../lib/tags.js';
import { Logger } from '../../logger.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sGetCommand = defineCommand({
  description: 'Get information about a Kubernetes cluster',
  since: '4.3.0',
  options: {
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { format, org: orgIdOrName } = options;

    const { ownerId, cluster: k8sInfo } = await k8sGetClusterRef(orgIdOrName, clusterIdOrName);

    switch (format) {
      case 'json':
        Logger.printJson(k8sInfo);
        break;
      case 'human':
      default: {
        const topo = k8sInfo.topologyConfig;
        const overview = {
          Name: k8sInfo.name,
          ID: k8sInfo.id,
          Status: k8sInfo.status,
          Version: k8sInfo.version,
          Topology: formatTopology(topo),
          // autoscalingEnabled is a deprecated alias of nodeAutoprovisioning, the API omits it when it was never set
          ...(k8sInfo.features?.autoscalingEnabled != null && {
            Autoscaling: formatFeatureState(k8sInfo.features.autoscalingEnabled, k8sInfo.status),
          }),
          'Node auto-provisioning': formatFeatureState(k8sInfo.features?.nodeAutoprovisioning, k8sInfo.status),
          'Persistent storage': k8sInfo.features?.csi ? 'enabled' : 'disabled',
        };
        if (k8sInfo.apiServerUrl != null) {
          overview['API server'] = k8sInfo.apiServerUrl;
        }
        if (k8sInfo.zoneId != null) {
          overview.Zone = await formatZone(ownerId, k8sInfo.zoneId);
        }
        if (k8sInfo.networkGroupId != null) {
          overview['Network Group'] = k8sInfo.networkGroupId;
        }
        overview['Max vCPUs'] = k8sInfo.quota?.maxCpuCores ?? 'none';
        overview['Max RAM'] = k8sInfo.quota?.maxRamGb != null ? `${k8sInfo.quota.maxRamGb} GB` : 'none';
        if (k8sInfo.tags?.length) {
          overview.Tags = formatTags(k8sInfo.tags, { color: false });
        }
        if (k8sInfo.description) {
          overview.Description = k8sInfo.description;
        }
        if (k8sInfo.storageUsageBytes != null) {
          overview.Storage = `${Math.round((k8sInfo.storageUsageBytes / 1000 ** 3) * 100) / 100} GB`;
        }
        console.table(overview);

        if (k8sInfo.failure != null) {
          const { operation, step, message } = k8sInfo.failure;
          Logger.println('');
          Logger.println(
            `${styleText('red', '✗ Last failure:')} ${message.replace(/\.$/, '')} (${operation}${step ? `, ${step}` : ''}, ${k8sInfo.failure.occurredAt})`,
          );
        }
        // Even without a recorded failure
        if (k8sInfo.status === 'FAILED') {
          if (k8sInfo.failure == null) {
            Logger.println('');
          }
          Logger.println(formatClusterNextStep(k8sInfo, orgIdOrName));
        }
        if (k8sInfo.waiting != null) {
          const { dependency, step, attempts, nextAttemptAt } = k8sInfo.waiting;
          Logger.println('');
          Logger.println(
            `⏳ Waiting for ${dependency}${step ? ` at step ${step}` : ''} (${attempts} attempts, next one at ${nextAttemptAt ?? 'an unknown time'})`,
          );
        }

        if (topo?.topology === 'DISTRIBUTED' && topo.components) {
          Logger.println('');
          Logger.println('🧩 Control plane components');
          console.table(
            Object.fromEntries(
              Object.entries(topo.components).map(([name, c]) => [
                name,
                { Flavor: c?.flavor ?? '-', RF: c?.replicationFactor ?? '-' },
              ]),
            ),
          );
        }

        if (k8sInfo.nodeGroups?.length) {
          Logger.println('');
          Logger.println(`🧮 Node groups (${k8sInfo.nodeGroups.length})`);
          console.table(
            Object.fromEntries(
              k8sInfo.nodeGroups.map((ng) => [
                ng.id,
                {
                  Name: ng.name,
                  Status: ng.status,
                  Flavor: ng.flavor,
                  Nodes: `${ng.currentNodeCount}/${ng.targetNodeCount}`,
                },
              ]),
            ),
          );
        }

        if (k8sInfo.loadBalancers?.length) {
          Logger.println('');
          Logger.println(`🔀 Load balancers (${k8sInfo.loadBalancers.length})`);
          k8sInfo.loadBalancers.forEach((lb) => {
            console.table({
              ID: lb.id,
              Flavor: lb.flavor,
              IPs: lb.ips?.join(', ') ?? '-',
              Domain: lb.domainName ?? '-',
            });
          });
        }

        printKubeconfigHint(k8sInfo, orgIdOrName);
        break;
      }
    }
  },
});

function formatTopology(topo) {
  if (topo == null) {
    return '-';
  }
  if (topo.topology === 'DISTRIBUTED') {
    return 'DISTRIBUTED';
  }
  return `${topo.topology} (${topo.flavor}, rf=${topo.replicationFactor})`;
}

// The API server answers once deployed, and as long as the cluster is not being deleted
const API_SERVER_STARTING_STATUSES = ['TO_DEPLOY', 'DEPLOYING', 'WAITING_ON_DEPENDENCY'];

/**
 * @param {{ id: string, status: string }} cluster
 * @param {object} [orgIdOrName]
 */
function printKubeconfigHint(cluster, orgIdOrName) {
  if (K8S_CLUSTER_DELETION_STATUSES.includes(cluster.status)) {
    return;
  }
  const command = styleText('blue', `clever k8s get-kubeconfig ${cluster.id}${formatOrgOption(orgIdOrName)}`);
  Logger.println('');
  Logger.println(
    API_SERVER_STARTING_STATUSES.includes(cluster.status)
      ? `Once its API server is up, get the kubeconfig with ${command}`
      : `Get the kubeconfig with ${command}`,
  );
}

/**
 * The zone name and ID, or its ID alone when the organisation's zones do not list it (zone names are not unique)
 * @param {string} ownerId
 * @param {string} zoneId
 * @returns {Promise<string>}
 */
async function formatZone(ownerId, zoneId) {
  const zoneName = await k8sGetZoneNames(ownerId)
    .then((names) => names.get(zoneId))
    .catch(() => null);
  return zoneName != null ? `${zoneName} (${zoneId})` : zoneId;
}
