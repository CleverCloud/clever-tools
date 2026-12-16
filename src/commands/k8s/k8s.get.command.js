import { defineCommand } from '../../lib/define-command.js';
import { formatFeatureState, k8sGetClusterRef } from '../../lib/k8s.js';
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

    const { cluster: k8sInfo } = await k8sGetClusterRef(orgIdOrName, clusterIdOrName);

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
        if (k8sInfo.tags?.length) {
          overview.Tags = formatTags(k8sInfo.tags, { color: false });
        }
        if (k8sInfo.description) {
          overview.Description = k8sInfo.description;
        }
        if (k8sInfo.storageUsageBytes != null) {
          overview.Storage = `${Math.round((k8sInfo.storageUsageBytes / 1024 ** 3) * 100) / 100} GB`;
        }
        console.table(overview);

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

        Logger.println('');
        const orgMessageComplement = orgIdOrName ? `--org "${orgIdOrName.orga_id || orgIdOrName.orga_name}"` : '';

        Logger.println(
          `Once ACTIVE, get the kubeconfig with ${styleText('blue', `clever k8s get-kubeconfig ${k8sInfo.id} ${orgMessageComplement}`)}`,
        );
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
