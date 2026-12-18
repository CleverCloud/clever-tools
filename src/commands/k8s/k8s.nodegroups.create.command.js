import { z } from 'zod';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { k8sCreateNodeGroup } from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { flavorCount, k8sLabel, k8sTaint } from '../../parsers.js';
import { humanJsonOutputFormatOption, orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg } from './k8s.args.js';

export const k8sNodeGroupCreateCommand = defineCommand({
  description: 'Create a node group on a Kubernetes cluster',
  since: '4.9.0',
  options: {
    description: defineOption({
      name: 'description',
      schema: z.string().optional(),
      description: 'Free-form node group description',
      placeholder: 'description',
    }),
    tag: defineOption({
      name: 'tag',
      schema: z.string().optional(),
      description: 'Arbitrary tag attached to the node group',
      placeholder: 'tag',
    }),
    labels: defineOption({
      name: 'label',
      schema: z
        .union([z.string(), z.array(z.string())])
        .transform((value) => [value].flat().map(k8sLabel))
        .optional(),
      description: 'Kubernetes label of the nodes (format: <key>=<value>), repeat --label to set several labels',
      placeholder: 'key=value',
    }),
    taints: defineOption({
      name: 'taint',
      schema: z
        .union([z.string(), z.array(z.string())])
        .transform((value) => [value].flat().map(k8sTaint))
        .optional(),
      description:
        'Kubernetes taint of the nodes (format: <key>[=<value>]:<effect>, the effect being NoSchedule, PreferNoSchedule or NoExecute), repeat --taint to set several taints',
      placeholder: 'key=value:effect',
    }),
    org: orgaIdOrNameOption,
    format: humanJsonOutputFormatOption,
  },
  args: [
    k8sIdOrNameArg,
    defineArgument({
      schema: z.string(),
      description: 'Node group name (lowercase RFC 1123 subdomain)',
      placeholder: 'nodegroup-name',
    }),
    defineArgument({
      schema: z.string().transform(flavorCount),
      description: 'Node group flavor and target node count (format: <flavor>:<count>, e.g.: XS:3)',
      placeholder: 'flavor:count',
    }),
  ],
  async handler(options, clusterIdOrName, nodeGroupName, spec) {
    const { org: orgIdOrName } = options;
    const nodeGroup = await k8sCreateNodeGroup(orgIdOrName, clusterIdOrName, {
      name: nodeGroupName,
      flavor: spec.flavor,
      targetNodeCount: spec.targetNodeCount,
      description: options.description,
      tag: options.tag,
      labels: options.labels,
      taints: options.taints,
    });
    if (options.format === 'json') {
      Logger.printJson(nodeGroup);
      return;
    }
    const command = `clever k8s nodegroups get ${nodeGroup.clusterId} ${nodeGroup.id}${formatOrgOption(orgIdOrName)}`;
    Logger.println(
      `🚀 Node group ${styleText('white', `${nodeGroup.name} (${nodeGroup.id})`)} is being deployed, follow it with ${styleText('blue', command)}`,
    );
  },
});
