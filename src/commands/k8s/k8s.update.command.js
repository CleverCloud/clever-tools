import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { NODE_AUTOPROVISIONING_HINT, buildClusterFeaturesPatch, k8sUpdate } from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sUpdateCommand = defineCommand({
  description: 'Update a Kubernetes cluster metadata or features',
  since: '4.9.0',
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
    autoscaling: defineOption({
      name: 'autoscaling',
      schema: z.boolean().default(false),
      description: 'Enable node auto-provisioning, same as --node-autoprovisioning',
      deprecated: 'use `--node-autoprovisioning` instead',
    }),
    disableAutoscaling: defineOption({
      name: 'disable-autoscaling',
      schema: z.boolean().default(false),
      description: 'Disable node auto-provisioning enabled with --autoscaling',
      deprecated: 'only needed on a cluster where `--autoscaling` was used',
    }),
    nodeAutoprovisioning: defineOption({
      name: 'node-autoprovisioning',
      schema: z.boolean().default(false),
      description: 'Enable node autoscaling via node auto-provisioning, powered by Karpenter',
    }),
    disableNodeAutoprovisioning: defineOption({
      name: 'disable-node-autoprovisioning',
      schema: z.boolean().default(false),
      description: 'Disable node autoscaling via node auto-provisioning, uninstalls Karpenter',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg],
  async handler(options, clusterIdOrName) {
    const { org: orgIdOrName } = options;

    const updates = {};
    if (options.name != null) {
      updates.name = options.name;
    }
    if (options.description != null) {
      updates.description = options.description;
    }

    const features = buildClusterFeaturesPatch(options);
    if (Object.keys(features).length > 0) {
      updates.features = features;
    }

    if (Object.keys(updates).length === 0) {
      throw new Error(
        'No update specified. Provide at least one of --name, --description, --autoscaling, --disable-autoscaling, --node-autoprovisioning, --disable-node-autoprovisioning',
      );
    }

    const cluster = await k8sUpdate(orgIdOrName, clusterIdOrName, updates);
    Logger.printSuccess(`Cluster ${styleText('green', cluster.name)} updated`);

    if (options.nodeAutoprovisioning) {
      Logger.printInfo(NODE_AUTOPROVISIONING_HINT);
    }
    if (options.disableNodeAutoprovisioning) {
      // The API keeps Karpenter installed while either of the two flags asks for it
      Logger.printInfo(
        cluster.features?.autoscalingEnabled
          ? `Karpenter stays installed while autoscaling is enabled, use ${styleText('blue', '--disable-autoscaling')} to uninstall it`
          : 'Karpenter is being uninstalled from the cluster',
      );
    }
  },
});
