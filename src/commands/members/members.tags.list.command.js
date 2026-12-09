import { defineCommand } from '../../lib/define-command.js';
import { listMemberTags, resolveTaggedMember } from '../../lib/member-tags.js';
import { formatOrganisation } from '../../lib/organisation-format.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameArg } from '../global.args.js';
import { humanJsonOutputFormatOption } from '../global.options.js';
import { memberIdOrEmailArg } from './members.args.js';

export const membersTagsListCommand = defineCommand({
  description: 'List the tags of a member of an organisation',
  since: '5.6.0',
  options: {
    format: humanJsonOutputFormatOption,
  },
  args: [orgaIdOrNameArg, memberIdOrEmailArg],
  async handler(options, orgaIdOrName, memberIdOrEmail) {
    const { format } = options;

    const taggedMember = await resolveTaggedMember(orgaIdOrName, memberIdOrEmail);
    const tags = await listMemberTags(taggedMember);
    const { organisation, userId, label } = taggedMember;

    switch (format) {
      case 'json':
        Logger.printJson({ organisationId: organisation.id, memberId: userId, tags });
        break;
      case 'human':
      default:
        if (tags.length === 0) {
          Logger.println(
            `🔎 No tag found on member ${label} in ${formatOrganisation(organisation)}, add one with ${styleText('blue', `clever members tags add ${organisation.id} ${label} <tag>`)} command`,
          );
          return;
        }

        Logger.println(
          `🔎 Found ${tags.length} tag${tags.length > 1 ? 's' : ''} on member ${label} in ${formatOrganisation(organisation)}:`,
        );
        for (const tag of tags) {
          Logger.println(`  • ${tag}`);
        }
        break;
    }
  },
});
