import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { rawMembers, USER_GIULIA, USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever members tags add', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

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
    it('with a member email, should add the tag to the member', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond(
        'PUT',
        `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/team`,
        200,
        ['team'],
      );

      const result = await runClever([
        'members',
        'tags',
        'add',
        ORGANISATION_FOO.id,
        'giulia.rossi@example.com',
        'team',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Tag team added to member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id})`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'PUT', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/team` },
      ]);
    });

    it('with a tag holding a colon and a space, should add it with the tag encoded in the path', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond(
        'PUT',
        `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/:tag`,
        200,
        ['project:my app'],
      );

      const result = await runClever(['members', 'tags', 'add', ORGANISATION_FOO.id, USER_GIULIA.id, 'project:my app']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Tag project:my app added to member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id})`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        {
          method: 'PUT',
          path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags/project%3Amy%20app`,
        },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with the tag "..", should fail with a usage error', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });

      const result = await runClever(['members', 'tags', 'add', ORGANISATION_FOO.id, USER_GIULIA.id, '..']);

      assertCleverResult(result, { exitCode: 1, usageError: 'tag: Tag must not be "." or ".."' });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with an empty tag, should fail with a usage error', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });

      const result = await runClever(['members', 'tags', 'add', ORGANISATION_FOO.id, USER_GIULIA.id, '']);

      assertCleverResult(result, { exitCode: 1, usageError: 'tag: Tag must not be empty' });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });
});
