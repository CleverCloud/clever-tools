import { defineCommand } from '../../lib/define-command.js';
import { removeMemberTag, resolveTaggedMember } from '../../lib/member-tags.js';
import { formatOrganisation } from '../../lib/organisation-format.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameArg, tagArg } from '../global.args.js';
import { memberIdOrEmailArg } from './members.args.js';

export const membersTagsRemoveCommand = defineCommand({
  description: 'Remove a tag from a member of an organisation, who sees the whole organisation once without tags',
  since: '5.6.0',
  options: {},
  args: [orgaIdOrNameArg, memberIdOrEmailArg, tagArg],
  async handler(_options, orgaIdOrName, memberIdOrEmail, tag) {
    const taggedMember = await resolveTaggedMember(orgaIdOrName, memberIdOrEmail);
    await removeMemberTag(taggedMember, tag);
    Logger.printSuccess(
      `Tag ${tag} removed from member ${taggedMember.label} in ${formatOrganisation(taggedMember.organisation)}`,
    );
  },
});
