import { defineCommand } from '../../lib/define-command.js';
import { listMemberTags, removeMemberTag, resolveTaggedMember } from '../../lib/member-tags.js';
import { formatOrganisation } from '../../lib/organisation-format.js';
import { assertInteractiveTerminal, confirm } from '../../lib/prompts.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameArg } from '../global.args.js';
import { skipConfirmationOption } from '../global.options.js';
import { memberIdOrEmailArg } from './members.args.js';

export const membersTagsRemoveAllCommand = defineCommand({
  description: 'Remove all the tags of a member of an organisation, who then sees the whole organisation',
  since: '5.6.0',
  options: {
    skipConfirmation: skipConfirmationOption,
  },
  args: [orgaIdOrNameArg, memberIdOrEmailArg],
  async handler(options, orgaIdOrName, memberIdOrEmail) {
    const { skipConfirmation } = options;

    const taggedMember = await resolveTaggedMember(orgaIdOrName, memberIdOrEmail);
    const memberLabel = `member ${taggedMember.label} in ${formatOrganisation(taggedMember.organisation)}`;
    const tags = await listMemberTags(taggedMember);

    if (tags.length === 0) {
      Logger.println(`🔎 No tag found on ${memberLabel}`);
      return;
    }

    if (!skipConfirmation) {
      assertInteractiveTerminal('Use --yes to skip the confirmation.');
      await confirm(
        `Remove the ${tags.length} tag${tags.length > 1 ? 's' : ''} of ${memberLabel}? The member will see the whole organisation.`,
        'Aborted, no tags removed',
        false,
      );
    }

    // No endpoint replaces every tag of a member: they are removed one by one
    for (const tag of tags) {
      await removeMemberTag(taggedMember, tag);
    }
    Logger.printSuccess(`All tags removed from ${memberLabel}`);
  },
});
