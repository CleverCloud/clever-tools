import { describe, it } from 'node:test';
import pkg from '../../package.json' with { type: 'json' };
import { assertCleverResult } from '../../test/assert-clever-result.ts';
import { APP_NODE, LINKED_APP_NODE } from '../../test/fixtures/application.ts';
import { ORGANISATION_FOO } from '../../test/fixtures/organisation.ts';
import { assertApiCalls } from '../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../test/setup-clever-sandbox.ts';

const KEYCLOAK_ID = 'keycloak_00000000-0000-4000-8000-000000000900';
const K8S_ID = 'kubernetes_01HZZZZZZZZZZZZZZZZZZZZZZZ';
const VERSIONS = { installed: '1.0.0', latest: '2.0.0', available: ['1.5.0', '2.0.0'], needUpdate: true };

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

  describe('Version checks', () => {
    it('with an outdated operator and the answer "y", should print the update command without updating', async () => {
      fsMock.writeExperimentalFeaturesFile({ operators: true });
      envMock.set('AI_AGENT', 'opencode');
      const path = `/v4/addon-providers/addon-keycloak/addons/${KEYCLOAK_ID}/version`;
      await apiMock.respond('GET', `${path}/check`, 200, VERSIONS);
      await apiMock.respond('POST', `${path}/update`, 200, {});

      const result = await runClever(['keycloak', 'version', 'check', KEYCLOAK_ID], { stdin: 'y\n' });

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 ${KEYCLOAK_ID} is outdated
             • Installed version: 1.0.0
             • Latest version: 2.0.0

          To update it, once the user has agreed: clever keycloak version update ${KEYCLOAK_ID} --target 2.0.0
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: `${path}/check` }]);
    });

    it('with an outdated cluster, --org and the answer "y", should print the update command without updating', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      envMock.set('AI_AGENT', 'opencode');
      const path = `/v4/kubernetes/organisations/${ORGANISATION_FOO.id}/clusters/${K8S_ID}/version`;
      await apiMock.respond('GET', `${path}/check`, 200, VERSIONS);
      await apiMock.respond('POST', `${path}/update`, 200, {});

      const result = await runClever(['k8s', 'version', 'check', K8S_ID, '--org', ORGANISATION_FOO.id], {
        stdin: 'y\n',
      });

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 ${K8S_ID} is outdated
             • Installed version: 1.0.0
             • Latest version: 2.0.0

          To update it, once the user has agreed: clever k8s version update ${K8S_ID} --target 2.0.0 --org ${ORGANISATION_FOO.id}
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: `${path}/check` }]);
    });
  });
});
