import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ORGANISATION_FOO, ORGANISATION_SELF } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { rawMembers, USER_GIULIA, USER_JAN, USER_LUKAS, USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever members list', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with members, should list them without NONE, the current user first, in human format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([
          { user: { ...USER_LUKAS, preferredMFA: null }, role: 'MANAGER' },
          { user: { ...USER_GIULIA, name: null, preferredMFA: 'NONE' }, role: 'DEVELOPER' },
          { user: USER_JAN, role: 'NONE' },
          { user: USER_SELF, role: 'ADMIN', job: 'CTO' },
        ]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────┬───────────────┬───────────────────────────┬───────────────────────────────────────────┬──────────┐
          │ ROLE      │ NAME          │ EMAIL                     │ ID                                        │ 2FA      │
          ├───────────┼───────────────┼───────────────────────────┼───────────────────────────────────────────┼──────────┤
          │ ADMIN     │ Marie Dubois  │ marie.dubois@example.com  │ ${USER_SELF.id} │ enabled  │
          │ MANAGER   │ Lukas Schmidt │ lukas.schmidt@example.com │ ${USER_LUKAS.id} │ disabled │
          │ DEVELOPER │ -             │ giulia.rossi@example.com  │ ${USER_GIULIA.id} │ disabled │
          └───────────┴───────────────┴───────────────────────────┴───────────────────────────────────────────┴──────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });

    it('with several members per role, should sort by role then by name, ignoring the case', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([
          { user: { ...USER_GIULIA, name: 'Zoe', preferredMFA: null }, role: 'DEVELOPER' },
          { user: { ...USER_JAN, name: 'bob', preferredMFA: null }, role: 'DEVELOPER' },
          { user: { ...USER_SELF, name: 'alice' }, role: 'ADMIN' },
          { user: { ...USER_LUKAS, name: 'Adam', preferredMFA: null }, role: 'MANAGER' },
        ]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────┬───────┬───────────────────────────┬───────────────────────────────────────────┬──────────┐
          │ ROLE      │ NAME  │ EMAIL                     │ ID                                        │ 2FA      │
          ├───────────┼───────┼───────────────────────────┼───────────────────────────────────────────┼──────────┤
          │ ADMIN     │ alice │ marie.dubois@example.com  │ ${USER_SELF.id} │ enabled  │
          │ MANAGER   │ Adam  │ lukas.schmidt@example.com │ ${USER_LUKAS.id} │ disabled │
          │ DEVELOPER │ bob   │ jan.kowalski@example.com  │ ${USER_JAN.id} │ disabled │
          │ DEVELOPER │ Zoe   │ giulia.rossi@example.com  │ ${USER_GIULIA.id} │ disabled │
          └───────────┴───────┴───────────────────────────┴───────────────────────────────────────────┴──────────┘
        `,
      });
    });

    it('with members, should list them in json format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([
          { user: { ...USER_GIULIA, name: null, preferredMFA: null }, role: 'DEVELOPER' },
          { user: USER_JAN, role: 'NONE' },
          { user: USER_SELF, role: 'ADMIN' },
        ]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: [
          {
            id: USER_SELF.id,
            email: 'marie.dubois@example.com',
            name: 'Marie Dubois',
            role: 'ADMIN',
            mfa: 'TOTP',
            isMfaEnabled: true,
            isCurrentUser: true,
          },
          {
            id: USER_GIULIA.id,
            email: 'giulia.rossi@example.com',
            name: null,
            role: 'DEVELOPER',
            mfa: null,
            isMfaEnabled: false,
            isCurrentUser: false,
          },
        ],
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });

    it('with --role in any case and --without-2fa, should only list the matching members in human format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([
          { user: { ...USER_SELF, preferredMFA: null }, role: 'ADMIN' },
          { user: { ...USER_GIULIA, preferredMFA: null }, role: 'DEVELOPER' },
          { user: USER_LUKAS, role: 'DEVELOPER' },
        ]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--role', 'Developer', '--without-2fa']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────┬──────────────┬──────────────────────────┬───────────────────────────────────────────┬──────────┐
          │ ROLE      │ NAME         │ EMAIL                    │ ID                                        │ 2FA      │
          ├───────────┼──────────────┼──────────────────────────┼───────────────────────────────────────────┼──────────┤
          │ DEVELOPER │ Giulia Rossi │ giulia.rossi@example.com │ ${USER_GIULIA.id} │ disabled │
          └───────────┴──────────────┴──────────────────────────┴───────────────────────────────────────────┴──────────┘
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });

    it('with filters matching nobody, should print that no member was found in human format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([{ user: USER_SELF, role: 'ADMIN' }]),
      );

      const result = await runClever(['members', 'list', 'Foo Inc', '--role', 'accounting']);

      assertCleverResult(result, { exitCode: 0, stdoutText: `🔎 No member found in Foo Inc (${ORGANISATION_FOO.id})` });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });
  });

  describe('with the tags feature enabled', () => {
    /** Answer the summary with `ORGANISATION_FOO`, and its members with the given tags. */
    async function mockMembersWithTags(memberships: Parameters<typeof rawMembers>[0]) {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members`, 200, rawMembers(memberships));
    }

    it('with tagged members, should add a TAGS column with one tag per line in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockMembersWithTags([
        { user: USER_SELF, role: 'ADMIN' },
        { user: USER_GIULIA, role: 'DEVELOPER', tags: ['project:foo', 'team:web, mobile'] },
      ]);

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────┬──────────────┬──────────────────────────┬───────────────────────────────────────────┬─────────┬──────────────────┐
          │ ROLE      │ NAME         │ EMAIL                    │ ID                                        │ 2FA     │ TAGS             │
          ├───────────┼──────────────┼──────────────────────────┼───────────────────────────────────────────┼─────────┼──────────────────┤
          │ ADMIN     │ Marie Dubois │ marie.dubois@example.com │ ${USER_SELF.id} │ enabled │ -                │
          │ DEVELOPER │ Giulia Rossi │ giulia.rossi@example.com │ ${USER_GIULIA.id} │ enabled │ project:foo      │
          │           │              │                          │                                           │         │ team:web, mobile │
          └───────────┴──────────────┴──────────────────────────┴───────────────────────────────────────────┴─────────┴──────────────────┘
        `,
      });
    });

    it('with tagged members, should list their tags in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockMembersWithTags([{ user: USER_GIULIA, role: 'DEVELOPER', tags: ['project:foo'] }]);

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: [
          {
            id: USER_GIULIA.id,
            email: 'giulia.rossi@example.com',
            name: 'Giulia Rossi',
            role: 'DEVELOPER',
            mfa: USER_GIULIA.preferredMFA,
            isMfaEnabled: USER_GIULIA.preferredMFA === 'TOTP',
            isCurrentUser: false,
            tags: ['project:foo'],
          },
        ],
      });
    });

    it('with --tag twice, should only list the members carrying both tags in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockMembersWithTags([
        { user: USER_SELF, role: 'ADMIN', tags: ['project:foo'] },
        { user: USER_GIULIA, role: 'DEVELOPER', tags: ['project:foo', 'team:web'] },
      ]);

      const result = await runClever([
        'members',
        'list',
        ORGANISATION_FOO.id,
        '--tag',
        'project:foo',
        '--tag',
        'team:web',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────────┬──────────────┬──────────────────────────┬───────────────────────────────────────────┬─────────┬─────────────┐
          │ ROLE      │ NAME         │ EMAIL                    │ ID                                        │ 2FA     │ TAGS        │
          ├───────────┼──────────────┼──────────────────────────┼───────────────────────────────────────────┼─────────┼─────────────┤
          │ DEVELOPER │ Giulia Rossi │ giulia.rossi@example.com │ ${USER_GIULIA.id} │ enabled │ project:foo │
          │           │              │                          │                                           │         │ team:web    │
          └───────────┴──────────────┴──────────────────────────┴───────────────────────────────────────────┴─────────┴─────────────┘
        `,
      });
    });

    it('with no tagged member, should not add the TAGS column in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockMembersWithTags([{ user: USER_SELF, role: 'ADMIN' }]);

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────┬──────────────┬──────────────────────────┬───────────────────────────────────────────┬─────────┐
          │ ROLE  │ NAME         │ EMAIL                    │ ID                                        │ 2FA     │
          ├───────┼──────────────┼──────────────────────────┼───────────────────────────────────────────┼─────────┤
          │ ADMIN │ Marie Dubois │ marie.dubois@example.com │ ${USER_SELF.id} │ enabled │
          └───────┴──────────────┴──────────────────────────┴───────────────────────────────────────────┴─────────┘
        `,
      });
    });
  });

  describe('with the tags feature disabled', () => {
    it('with --tag, should fail with the command to enable the feature, without calling the API', async () => {
      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--tag', 'project:foo']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] --tag is an experimental option of clever members list, enable it with: clever features enable tags',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a tagged member, should not show its tags in human format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([{ user: USER_SELF, role: 'ADMIN', tags: ['project:foo'] }]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌───────┬──────────────┬──────────────────────────┬───────────────────────────────────────────┬─────────┐
          │ ROLE  │ NAME         │ EMAIL                    │ ID                                        │ 2FA     │
          ├───────┼──────────────┼──────────────────────────┼───────────────────────────────────────────┼─────────┤
          │ ADMIN │ Marie Dubois │ marie.dubois@example.com │ ${USER_SELF.id} │ enabled │
          └───────┴──────────────┴──────────────────────────┴───────────────────────────────────────────┴─────────┘
        `,
      });
    });

    it('with a tagged member, should not show its tags in json format', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond(
        'GET',
        `/v2/organisations/${ORGANISATION_FOO.id}/members`,
        200,
        rawMembers([{ user: USER_GIULIA, role: 'DEVELOPER', tags: ['project:foo'] }]),
      );

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: [
          {
            id: USER_GIULIA.id,
            email: 'giulia.rossi@example.com',
            name: 'Giulia Rossi',
            role: 'DEVELOPER',
            mfa: USER_GIULIA.preferredMFA,
            isMfaEnabled: USER_GIULIA.preferredMFA === 'TOTP',
            isCurrentUser: false,
          },
        ],
      });
    });
  });

  describe('CLI errors', () => {
    it('with the role none, should print a usage error', async () => {
      const result = await runClever(['members', 'list', ORGANISATION_FOO.id, '--role', 'none']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError: 'role: Invalid option: expected one of "admin"|"manager"|"developer"|"accounting"',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with the personal space, should print an error without listing the members', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );

      const result = await runClever(['members', 'list', ORGANISATION_SELF.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Personal spaces have no members, use an organisation instead',
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v2/summary' }]);
    });
  });

  describe('Environment errors', () => {
    it('with a member list refused by the API, should print its message', async () => {
      await apiMock.respond(
        'GET',
        '/v2/summary',
        200,
        rawSummary({ organisations: [{ organisation: ORGANISATION_FOO, role: 'ADMIN' }] }),
      );
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members`, 403, {
        id: 6451,
        type: 'error',
        message: 'You are not allowed to list the members',
      });

      const result = await runClever(['members', 'list', ORGANISATION_FOO.id]);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] You are not allowed to list the members' });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });
  });
});
