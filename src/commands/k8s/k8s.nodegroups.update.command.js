import { z } from 'zod';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrgOption } from '../../lib/format-org-option.js';
import { k8sUpdateNodeGroup } from '../../lib/k8s.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameOption } from '../global.options.js';
import { k8sIdOrNameArg, k8sNodeGroupIdOrNameArg } from './k8s.args.js';
import { drainPolicyOption } from './k8s.options.js';

export const k8sNodeGroupUpdateCommand = defineCommand({
  description: 'Update a node group on a Kubernetes cluster',
  since: '4.9.0',
  options: {
    count: defineOption({
      name: 'count',
      schema: z.coerce.number().int().optional(),
      description: 'Target node count',
      placeholder: 'count',
    }),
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
    name: defineOption({
      name: 'name',
      schema: z.string().optional(),
      description: 'Rename the node group',
      placeholder: 'name',
    }),
    drainPolicy: defineOption({
      ...drainPolicyOption,
      description:
        'What to do with a node whose pods will not leave, with a lower --count or alone to retry a node group whose nodes would not drain: strict keeps it and fails (default), force deletes it after a shorter deadline',
    }),
    org: orgaIdOrNameOption,
  },
  args: [k8sIdOrNameArg, k8sNodeGroupIdOrNameArg],
  async handler(options, clusterIdOrName, nodeGroupIdOrName) {
    const { org: orgIdOrName } = options;

    const updates = {};
    if (options.name != null) {
      updates.name = options.name;
    }
    if (options.count != null) {
      updates.targetNodeCount = options.count;
    }
    if (options.description != null) {
      updates.description = options.description;
    }
    if (options.tag != null) {
      updates.tag = options.tag;
    }

    // Alone, the drain policy retries a failed node group whose nodes would not drain
    if (options.drainPolicy != null) {
      updates.drainPolicy = options.drainPolicy;
    }
    if (Object.keys(updates).length === 0) {
      throw new Error(
        'No update specified. Provide at least one of --name, --count, --description, --tag, --drain-policy',
      );
    }

    const nodeGroup = await k8sUpdateNodeGroup(orgIdOrName, clusterIdOrName, nodeGroupIdOrName, updates);
    const command = `clever k8s nodegroups get ${nodeGroup.clusterId} ${nodeGroup.id}${formatOrgOption(orgIdOrName)}`;
    const follow = `follow it with ${styleText('blue', command)}`;
    if (updates.targetNodeCount != null) {
      Logger.printSuccess(`Node group ${styleText('green', nodeGroup.name)} is being resized, ${follow}`);
    } else if (updates.drainPolicy != null) {
      Logger.printSuccess(`Node group ${styleText('green', nodeGroup.name)} updated, ${follow}`);
    } else {
      Logger.printSuccess(`Node group ${styleText('green', nodeGroup.name)} updated`);
    }
  },
});
