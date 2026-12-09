import { defineCommand } from '../../lib/define-command.js';
import { addMemberTag, resolveTaggedMember } from '../../lib/member-tags.js';
import { formatOrganisation } from '../../lib/organisation-format.js';
import { Logger } from '../../logger.js';
import { orgaIdOrNameArg, tagArg } from '../global.args.js';
import { memberIdOrEmailArg } from './members.args.js';

export const membersTagsAddCommand = defineCommand({
  description: 'Add a tag to a member of an organisation, who then only sees the resources sharing one of its tags',
  since: '5.6.0',
  options: {},
  args: [orgaIdOrNameArg, memberIdOrEmailArg, tagArg],
  async handler(_options, orgaIdOrName, memberIdOrEmail, tag) {
    const taggedMember = await resolveTaggedMember(orgaIdOrName, memberIdOrEmail);
    await addMemberTag(taggedMember, tag);
    Logger.printSuccess(
      `Tag ${tag} added to member ${taggedMember.label} in ${formatOrganisation(taggedMember.organisation)}`,
    );
  },
});
