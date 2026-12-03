import { describe, it } from 'node:test';
import pkg from '../../package.json' with { type: 'json' };
import { assertCleverResult } from '../../test/assert-clever-result.ts';
import { APP_NODE, LINKED_APP_NODE } from '../../test/fixtures/application.ts';
import { assertApiCalls } from '../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../test/setup-clever-sandbox.ts';

// What changes in every command when an AI agent runs the CLI
describe('clever with AI_AGENT', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  describe('User-Agent', () => {
    const DELETE_INSTANCES_PATH = `/v2/organisations/${APP_NODE.ownerId}/applications/${APP_NODE.id}/instances`;

    it('without AI_AGENT, should send the name and version of the CLI', async () => {
      fsMock.writeAppConfigFile('myapp', { apps: [LINKED_APP_NODE] });
      fsMock.setCwd('myapp');
      await apiMock.respond('DELETE', DELETE_INSTANCES_PATH, 204);

      const result = await runClever(['stop']);

      assertCleverResult(result, { exitCode: 0, stdoutText: '✓ Application successfully stopped!' });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'DELETE', path: DELETE_INSTANCES_PATH, headers: { 'user-agent': `clever-tools/${pkg.version}` } },
      ]);
    });

    it('should also send the name of the agent', async () => {
      fsMock.writeAppConfigFile('myapp', { apps: [LINKED_APP_NODE] });
      fsMock.setCwd('myapp');
      envMock.set('AI_AGENT', 'opencode');
      await apiMock.respond('DELETE', DELETE_INSTANCES_PATH, 204);

      const result = await runClever(['stop']);

      assertCleverResult(result, { exitCode: 0, stdoutText: '✓ Application successfully stopped!' });
      assertApiCalls(await apiMock.getCalls(), [
        {
          method: 'DELETE',
          path: DELETE_INSTANCES_PATH,
          headers: { 'user-agent': `clever-tools/${pkg.version} agent/opencode` },
        },
      ]);
    });
  });
});
