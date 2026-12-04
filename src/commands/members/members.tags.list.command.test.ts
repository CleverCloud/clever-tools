import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { rawMembers, USER_GIULIA, USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever members tags list', () => {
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
    it('with a member email, should print the tags of the member in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, [
        'project:foo',
        'team:web',
      ]);

      const result = await runClever(['members', 'tags', 'list', ORGANISATION_FOO.id, 'giulia.rossi@example.com']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔎 Found 2 tags on member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id}):
            • project:foo
            • team:web
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags` },
      ]);
    });

    it('with a member ID, should print the tags of the member in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, [
        'project:foo',
      ]);

      const result = await runClever(['members', 'tags', 'list', ORGANISATION_FOO.id, USER_GIULIA.id, '-F', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: { organisationId: ORGANISATION_FOO.id, memberId: USER_GIULIA.id, tags: ['project:foo'] },
      });
    });

    it('with a member without tags, should print how to add one', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();
      await apiMock.respond('GET', `/v2/organisations/${ORGANISATION_FOO.id}/members/${USER_GIULIA.id}/tags`, 200, []);

      const result = await runClever(['members', 'tags', 'list', ORGANISATION_FOO.id, 'giulia.rossi@example.com']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `🔎 No tag found on member giulia.rossi@example.com in Foo Inc (${ORGANISATION_FOO.id}), add one with clever members tags add ${ORGANISATION_FOO.id} giulia.rossi@example.com <tag> command`,
      });
    });
  });

  describe('Environment errors', () => {
    it('with an email matching no member, should fail without reading any tag', async () => {
      fsMock.writeExperimentalFeaturesFile({ tags: true });
      await mockOrganisationFooAndMembers();

      const result = await runClever(['members', 'tags', 'list', ORGANISATION_FOO.id, 'nobody@example.com']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Member nobody@example.com not found in Foo Inc (${ORGANISATION_FOO.id})`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'GET', path: `/v2/organisations/${ORGANISATION_FOO.id}/members` },
      ]);
    });
  });
});
