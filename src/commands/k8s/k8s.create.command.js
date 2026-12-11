import { z } from 'zod';
import { printK8sLogo } from '../../lib/ascii.js';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import {
  k8sCreate,
  k8sGetPlatformProduct,
  k8sListZonesForCompletion,
  NODE_AUTOPROVISIONING_DEFAULTS,
  waitForK8sCluster,
} from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { flavorCount } from '../../parsers.js';
import {
  humanJsonOutputFormatOption,
  orgaIdOrNameOption,
  skipConfirmationOption,
  tagsOption,
} from '../global.options.js';
import { maxCpuOption, maxRamOption, toCeiling } from './k8s.options.js';

export const k8sCreateCommand = defineCommand({
  description: 'Create a Kubernetes cluster',
  since: '4.3.0',
  examples: [
    'clever k8s create myCluster',
    '',
    '# Node auto-provisioning adds and removes worker nodes as workloads need them. It starts with',
    '# a default NodePool and CleverNodeClass, clever-general-purpose: edit them or add your own,',
    '# see https://github.com/CleverCloud/karpenter-provider-clever-cloud/blob/master/examples/README.md',
    'clever k8s create myCluster --node-autoprovisioning',
  ],
  options: {
    clusterVersion: defineOption({
      name: 'cluster-version',
      schema: z.string().optional(),
      description: 'Kubernetes version to deploy (e.g.: 1.36)',
      placeholder: 'cluster-version',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return product.versions?.available ?? [];
      },
    }),
    description: defineOption({
      name: 'description',
      schema: z.string().optional(),
      description: 'Free-form cluster description',
      placeholder: 'description',
    }),
    tags: tagsOption,
    nodeAutoprovisioning: defineOption({
      name: 'node-autoprovisioning',
      schema: z.boolean().default(false),
      description:
        'Enable node auto-provisioning (Karpenter), which adds and removes worker nodes as workloads need them',
    }),
    persistentStorage: defineOption({
      name: 'persistent-storage',
      schema: z.boolean().default(false),
      description: 'Enable persistent storage (Ceph CSI)',
    }),
    topology: defineOption({
      name: 'topology',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description: 'Control plane topology (default: ALL_IN_ONE)',
      placeholder: 'topology',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return (product.topologies ?? []).map((t) => t.topology);
      },
    }),
    flavor: defineOption({
      name: 'flavor',
      schema: z
        .string()
        .transform((v) => v.toUpperCase())
        .optional(),
      description:
        'Control plane flavor, of every component with DISTRIBUTED (default: the smallest one of the topology)',
      placeholder: 'flavor',
      complete: async () => {
        const product = await k8sGetPlatformProduct();
        return (product.flavors ?? []).map((f) => f.name);
      },
    }),
    replicationFactor: defineOption({
      name: 'replication-factor',
      schema: z.coerce.number().int().optional(),
      description:
        'Control plane replication factor, of every component with DISTRIBUTED (default: the lowest one of the topology)',
      placeholder: 'replication-factor',
    }),
    nodeGroup: defineOption({
      name: 'nodegroup',
      schema: z.string().transform(flavorCount).optional(),
      description: 'Initial node group (format: <flavor>:<count>, e.g.: XS:3)',
      placeholder: 'flavor:count',
    }),
    zone: defineOption({
      name: 'zone',
      schema: z.string().optional(),
      description: 'Zone to create the cluster in, by name or ID (default: the zone of the organisation)',
      placeholder: 'zone',
      complete: k8sListZonesForCompletion,
    }),
    networkGroup: defineOption({
      name: 'network-group',
      schema: z.string().optional(),
      description: 'Network Group to attach the cluster to (default: a new one)',
      placeholder: 'ng-id',
    }),
    maxCpu: maxCpuOption,
    maxRam: maxRamOption,
    yes: { ...skipConfirmationOption, deprecated: 'k8s create no longer asks for a confirmation' },
    watch: defineOption({
      name: 'watch',
      schema: z.boolean().default(false),
      description: 'Watch the deployment until the cluster and its node groups are ready',
      aliases: ['w'],
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [
    defineArgument({
      schema: z.string(),
      description: 'Kubernetes cluster name',
      placeholder: 'cluster-name',
    }),
  ],
  async handler(options, clusterName) {
    const orgIdOrName = options.org;

    const cluster = await k8sCreate(clusterName, orgIdOrName, {
      version: options.clusterVersion,
      description: options.description,
      tags: options.tags,
      nodeAutoprovisioning: options.nodeAutoprovisioning,
      persistentStorage: options.persistentStorage,
      topology: options.topology,
      flavor: options.flavor,
      replicationFactor: options.replicationFactor,
      nodeGroup: options.nodeGroup,
      zone: options.zone,
      networkGroupId: options.networkGroup,
      maxCpu: toCeiling(options.maxCpu),
      maxRam: toCeiling(options.maxRam),
      json: options.format === 'json',
    });

    if (options.format === 'json') {
      const result = options.watch
        ? await waitForK8sCluster(cluster.tenantId, cluster.id, orgIdOrName, { printChanges: false })
        : cluster;
      Logger.printJson(result);
      return;
    }

    const withNap = options.nodeAutoprovisioning ? NODE_AUTOPROVISIONING_DEFAULTS : '';
    if (options.watch) {
      printK8sLogo();
      const deployedCluster = await waitForK8sCluster(cluster.tenantId, cluster.id, orgIdOrName);
      Logger.println('');
      Logger.printSuccess(
        `Cluster ${styleText('green', `${deployedCluster.name} (${deployedCluster.id})`)} deployed successfully${withNap}`,
      );
    } else {
      Logger.println(`🚀 Cluster ${styleText('white', `${cluster.name} (${cluster.id})`)} is being deployed${withNap}`);
    }

    Logger.println('');
    Logger.println(
      `You can get its information with ${styleText('blue', `clever k8s get ${cluster.id}${formatOrgOption(orgIdOrName)}`)}`,
    );
  },
});
