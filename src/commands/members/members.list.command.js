import { z } from 'zod';
import { isFeatureEnabled } from '../../config/features.js';
import { formatBorderedTable } from '../../format-table.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatOrganisation } from '../../lib/organisation-format.js';
import { assertNotPersonalSpace, fetchMembers, sortMembers } from '../../lib/organisation-members.js';
import { hasAllTags } from '../../lib/tags.js';
import { Logger } from '../../logger.js';
import { resolveOrganisationAndUser } from '../../models/organisation.js';
import { orgaIdOrNameArg } from '../global.args.js';
import { humanJsonOutputFormatOption, tagsFilterOption } from '../global.options.js';
import { ROLES_LIST, roleSchema } from './members.options.js';

export const membersListCommand = defineCommand({
  description: 'List the members of an organisation',
  since: '5.5.0',
  options: {
    role: defineOption({
      name: 'role',
      schema: roleSchema.optional(),
      description: `Only list the members with this role (${ROLES_LIST})`,
      placeholder: 'role',
    }),
    withoutMfa: defineOption({
      name: 'without-2fa',
      schema: z.boolean().default(false),
      description: 'Only list the members without 2FA',
    }),
    tags: { ...tagsFilterOption, featureFlag: 'tags' },
    format: humanJsonOutputFormatOption,
  },
  args: [orgaIdOrNameArg],
  async handler(options, orgaIdOrName) {
    const { role, withoutMfa, tags, format } = options;

    const { organisation, currentUserId } = await resolveOrganisationAndUser(orgaIdOrName);
    assertNotPersonalSpace(organisation);
    const members = sortMembers(await fetchMembers(organisation.id, currentUserId)).filter(
      (member) =>
        (role == null || member.role === role) &&
        (!withoutMfa || !member.isMfaEnabled) &&
        (tags == null || hasAllTags(member.tags, tags)),
    );

    // The tags stay out of the output until the tags feature is enabled
    const showTags = isFeatureEnabled('tags');

    switch (format) {
      case 'json': {
        Logger.printJson(showTags ? members : members.map(({ tags: _tags, ...member }) => member));
        break;
      }
      case 'human':
      default: {
        if (members.length === 0) {
          Logger.println(`🔎 No member found in ${formatOrganisation(organisation)}`);
          return;
        }
        // The TAGS column only shows up when a member has tags, one tag per line so that a comma in a tag reads well
        const withTags = showTags && members.some((member) => member.tags.length > 0);
        const rows = members.flatMap((member) => {
          const row = [
            member.role,
            member.name ?? '-',
            member.email,
            member.id,
            member.isMfaEnabled ? 'enabled' : 'disabled',
          ];
          if (!withTags) {
            return [row];
          }
          const [firstTag = '-', ...otherTags] = member.tags;
          return [[...row, firstTag], ...otherTags.map((tag) => [...row.map(() => ''), tag])];
        });
        const headers = ['ROLE', 'NAME', 'EMAIL', 'ID', '2FA', ...(withTags ? ['TAGS'] : [])];
        Logger.println(formatBorderedTable([headers, ...rows]));
      }
    }
  },
});
