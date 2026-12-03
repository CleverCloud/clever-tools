import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { rawMembers, USER_GIULIA, USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever members tags remove-all', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  /** Answer the summary with `ORGANISATION_FOO`, and its members `USER_SELF` (admin) and `USER_GIULIA` (developer). */
  async function mockOrganisationFooAndMembers() {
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
        { user: USER_SELF, role: 'ADMIN' },
        { user: USER_GIULIA, role: 'DEVELOPER' },
      ]),
    );
  }

  describe('Happy path', () => {
    it('with --yes, should remove every tag of the member one by one', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, [
        'project',
        'team',
      ]);
      await apiMock.respond(
        'DELETE',
        `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/project`,
        200,
        ['team'],
      );
      await apiMock.respond(
        'DELETE',
        `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/team`,
        200,
        [],
      );

      const result = await runClever([
        'members',
        'tags',
        'remove-all',
        ORGANISATION_FOO.id,
        'giulia.rossi@example.com',
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ All tags removed from member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id})`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags` },
        { method: 'DELETE', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/project` },
        { method: 'DELETE', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/team` },
      ]);
    });

    it('with a member without tags, should say so without asking for a confirmation', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, []);

      const result = await runClever([
        'members',
        'tags',
        'remove-all',
        ORGANISATION_FOO.id,
        'giulia.rossi@example.com',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🔎 No tag found on member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id})`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags` },
      ]);
    });
  });

  describe('Environment errors', () => {
    it('without --yes in a non interactive terminal, should fail without removing any tag', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, [
        'team',
      ]);

      const result = await runClever([
        'members',
        'tags',
        'remove-all',
        ORGANISATION_FOO.id,
        'giulia.rossi@example.com',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags` },
      ]);
    });

    it('with AI_AGENT and without --yes, should say that the user must confirm', async () => {
      envMock.set('AI_AGENT', 'opencode');
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, [
        'team',
      ]);

      const result = await runClever([
        'members',
        'tags',
        'remove-all',
        ORGANISATION_FOO.id,
        'giulia.rossi@example.com',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] This command needs the confirmation of the user. Once they have agreed, use --yes.',
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags` },
      ]);
    });
  });
});
