import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import {
  assertK8sClusterNotDeleted,
  k8sGetClusterRef,
  k8sUpdate,
  NODE_AUTOPROVISIONING_DEFAULTS,
  resolveK8sCluster,
} from '../../lib/k8s.js';
import { ask, assertCanConfirm } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption, skipConfirmationOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';
import { maxCpuOption, maxRamOption, toCeiling } from './k8s.options.js';

export const k8sUpdateCommand = defineCommand({
  description: 'Update the metadata, features, control plane or ceilings of a Kubernetes cluster',
  since: '4.9.0',
  examples: [
    'clever k8s update myCluster --name my-renamed-cluster',
    '',
    '# Node auto-provisioning adds and removes worker nodes as workloads need them. It starts with',
    '# a default NodePool and CleverNodeClass, clever-general-purpose: edit them or add your own,',
    '# see https://github.com/CleverCloud/karpenter-provider-clever-cloud/blob/master/examples/README.md',
    'clever k8s update myCluster --enable-node-autoprovisioning',
  ],
  options: {
    name: defineOption({
      name: 'name',
      schema: z.string().optional(),
      description: 'Rename the cluster',
      placeholder: 'name',
    }),
    description: defineOption({
      name: 'description',
      schema: z.string().optional(),
      description: 'Free-form cluster description, an empty one clears it',
      placeholder: 'description',
    }),
    enableNodeAutoprovisioning: defineOption({
      name: 'enable-node-autoprovisioning',
      schema: z.boolean().default(false),
      description:
        'Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them',
    }),
    disableNodeAutoprovisioning: defineOption({
      name: 'disable-node-autoprovisioning',
      schema: z.boolean().default(false),
      description:
        'Disable node auto-provisioning, which uninstalls Karpenter and deletes every NodePool, NodeOverlay and CleverNodeClass of the cluster',
    }),
    enablePersistentStorage: defineOption({
      name: 'enable-persistent-storage',
      schema: z.boolean().default(false),
      description: 'Enable persistent storage (Ceph CSI)',
    }),
    disablePersistentStorage: defineOption({
      name: 'disable-persistent-storage',
      schema: z.boolean().default(false),
      description: 'Disable persistent storage, once the cluster holds no volume nor snapshot',
    }),
    topology: defineOption({
      name: 'topology',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description: 'Move the control plane to another topology (ALL_IN_ONE, DEDICATED_COMPUTE)',
      placeholder: 'topology',
    }),
    flavor: defineOption({
      name: 'flavor',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description:
        'Change the flavor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)',
      placeholder: 'flavor',
    }),
    replicationFactor: defineOption({
      name: 'replication-factor',
      schema: z.coerce.number().int().optional(),
      description:
        'Change the replication factor of the control plane (the components of a DISTRIBUTED cluster cannot be changed from the CLI yet)',
      placeholder: 'replication-factor',
    }),
    maxCpu: maxCpuOption,
    maxRam: maxRamOption,
    yes: skipConfirmationOption,
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName } = options;

    if (options.enableNodeAutoprovisioning && options.disableNodeAutoprovisioning) {
      throw new Error('--enable-node-autoprovisioning and --disable-node-autoprovisioning are mutually exclusive');
    }
    if (options.enablePersistentStorage && options.disablePersistentStorage) {
      throw new Error('--enable-persistent-storage and --disable-persistent-storage are mutually exclusive');
    }

    const updates = {};
    if (options.name != null) {
      updates.name = options.name;
    }
    if (options.description != null) {
      updates.description = options.description;
    }

    const features = {};
    if (options.enableNodeAutoprovisioning) {
      features.nodeAutoprovisioning = true;
    }
    if (options.disableNodeAutoprovisioning) {
      // Karpenter stays installed while either flag is true: erase the deprecated one too (null, not false, which the
      // API would keep and report), as no option is left to turn it off on the clusters where it was enabled
      features.nodeAutoprovisioning = false;
      features.autoscalingEnabled = null;
    }
    if (options.enablePersistentStorage) {
      features.csi = true;
    }
    if (options.disablePersistentStorage) {
      features.csi = false;
    }
    if (Object.keys(features).length > 0) {
      updates.features = features;
    }

    const topologyConfig = {};
    if (options.topology != null) {
      topologyConfig.topology = options.topology;
    }
    if (options.flavor != null) {
      topologyConfig.flavor = options.flavor;
    }
    if (options.replicationFactor != null) {
      topologyConfig.replicationFactor = options.replicationFactor;
    }
    if (Object.keys(topologyConfig).length > 0) {
      updates.topologyConfig = topologyConfig;
    }

    const maxCpuCores = toCeiling(options.maxCpu);
    const maxRamGb = toCeiling(options.maxRam);
    if (maxCpuCores !== undefined || maxRamGb !== undefined) {
      // A merge patch: an absent ceiling is kept, a null one is removed
      updates.quota = {};
      if (maxCpuCores !== undefined) {
        updates.quota.maxCpuCores = maxCpuCores;
      }
      if (maxRamGb !== undefined) {
        updates.quota.maxRamGb = maxRamGb;
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new Error(
        'No update specified. Provide at least one of --name, --description, --enable-node-autoprovisioning, --disable-node-autoprovisioning, --enable-persistent-storage, --disable-persistent-storage, --topology, --flavor, --replication-factor, --max-cpu, --max-ram',
      );
    }

    const warnings = [];
    if (options.disableNodeAutoprovisioning) {
      warnings.push(
        'Disabling node auto-provisioning uninstalls Karpenter and deletes every NodePool, NodeOverlay and CleverNodeClass of the cluster, yours included. It is refused while nodes Karpenter provisioned are left.',
      );
    }
    if (updates.topologyConfig != null) {
      warnings.push('Changing the control plane may replace its machines, one at a time.');
    }
    // Resolved before any question: a cluster that does not exist fails first, and the question names the cluster
    let ref;
    if (warnings.length > 0 && !options.yes) {
      const clusterRef = await k8sGetClusterRef(orgIdOrName, clusterIdOrName, false);
      assertK8sClusterNotDeleted(clusterRef.cluster, 'updated');
      ref = clusterRef;
      // Print the warnings first: a script or an agent that cannot confirm still learns what needs the user's approval
      warnings.forEach((warning) => Logger.println(styleText('yellow', `⚠️  ${warning}`)));
      assertCanConfirm();
      const display = `${clusterRef.cluster.name} (${clusterRef.cluster.id})`;
      const proceed = await ask(`Update the Kubernetes cluster ${styleText('blue', display)}?`, false);
      if (!proceed) {
        Logger.println('Kubernetes cluster update cancelled');
        return;
      }
    } else {
      ref = await resolveK8sCluster(orgIdOrName, clusterIdOrName);
    }

    const cluster = await k8sUpdate(ref, updates);
    if (updates.features != null || updates.topologyConfig != null) {
      Logger.printSuccess(
        `Cluster ${styleText('green', cluster.name)} is being updated${options.enableNodeAutoprovisioning && cluster.status === 'RECONCILING' ? NODE_AUTOPROVISIONING_DEFAULTS : ''}, follow it with ${styleText('blue', `clever k8s get ${cluster.id}${formatOrgOption(orgIdOrName)}`)}`,
      );
    } else {
      Logger.printSuccess(`Cluster ${styleText('green', cluster.name)} updated`);
    }
  },
});
