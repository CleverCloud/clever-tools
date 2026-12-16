import assert from 'node:assert';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import pkg from '../../package.json' with { type: 'json' };
import { assertCleverResult } from '../../test/assert-clever-result.ts';
import { APP_NODE, LINKED_APP_NODE } from '../../test/fixtures/application.ts';
import { INSTANCE_NODE_1, rawOrchestrationInstances } from '../../test/fixtures/instance.ts';
import { ORGANISATION_FOO } from '../../test/fixtures/organisation.ts';
import { rawSummary } from '../../test/fixtures/summary.ts';
import { USER_SELF } from '../../test/fixtures/user.ts';
import { assertApiCalls } from '../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../test/setup-clever-sandbox.ts';

const KEYCLOAK_ID = 'keycloak_00000000-0000-4000-8000-000000000900';
const K8S_ID = 'kubernetes_01HZZZZZZZZZZZZZZZZZZZZZZZ';
const K8S_CLUSTER_PATH = `/v4/kubernetes/organisations/${ORGANISATION_FOO.id}/clusters/${K8S_ID}`;
const K8S_CLUSTER = { id: K8S_ID, tenantId: ORGANISATION_FOO.id, name: 'my-cluster', status: 'ACTIVE' };
const VERSIONS = { installed: '1.0.0', latest: '2.0.0', available: ['1.5.0', '2.0.0'], needUpdate: true };
const OAUTH_CONSUMER = { key: 'my-key', name: 'my-consumer', description: 'My consumer', rights: {} };
const CONFIRMATION_ERROR = '[ERROR] This command needs the confirmation of the user. Once they have agreed, use --yes.';

// What changes in every command when an AI agent runs the CLI
describe('clever with AI_AGENT', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  /** Answer the summary of the current user, with one OAuth consumer in their personal space, and this consumer. */
  async function mockGetOauthConsumer() {
    const summary = rawSummary();
    await apiMock.respond('GET', '/v2/summary', 200, {
      ...summary,
      user: { ...summary.user, consumers: [OAUTH_CONSUMER] },
    });
    await apiMock.respond(
      'GET',
      `/v2/organisations/${USER_SELF.id}/consumers/${OAUTH_CONSUMER.key}`,
      200,
      OAUTH_CONSUMER,
    );
  }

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
      const path = `${K8S_CLUSTER_PATH}/version`;
      await apiMock.respond('GET', K8S_CLUSTER_PATH, 200, K8S_CLUSTER);
      await apiMock.respond('GET', `${path}/check`, 200, VERSIONS);
      await apiMock.respond('POST', `${path}/update`, 200, {});

      const result = await runClever(['k8s', 'version', 'check', K8S_ID, '--org', ORGANISATION_FOO.id], {
        stdin: 'y\n',
      });

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          🔄 An upgrade is available for my-cluster
             • Installed version: 1.0.0
             • Latest version: 2.0.0

          To update it, once the user has agreed: clever k8s version update ${K8S_ID} --target 2.0.0 --org "${ORGANISATION_FOO.id}"
        `,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: K8S_CLUSTER_PATH },
        { method: 'GET', path: `${path}/check` },
      ]);
    });
  });

  describe('Questions', () => {
    it('with the answer "y" to a confirmation, should print an error without deleting', async () => {
      envMock.set('AI_AGENT', 'opencode');
      await mockGetOauthConsumer();
      await apiMock.respond('DELETE', '/v2/organisations/:ownerId/consumers/:key', 204);

      const result = await runClever(['oauth-consumers', 'delete', OAUTH_CONSUMER.key], { stdin: 'y\n' });

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: CONFIRMATION_ERROR,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'DELETE' }), []);
    });

    it('with the name of the application typed to confirm, should print an error without deleting', async () => {
      fsMock.writeAppConfigFile('myapp', { apps: [LINKED_APP_NODE] });
      fsMock.setCwd('myapp');
      envMock.set('AI_AGENT', 'opencode');
      const path = `/v2/organisations/${APP_NODE.ownerId}/applications/${APP_NODE.id}`;
      await apiMock.respond('GET', path, 200, APP_NODE);
      await apiMock.respond('DELETE', path, 204);

      const result = await runClever(['delete'], { stdin: `${APP_NODE.name}\n` });

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: CONFIRMATION_ERROR,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'DELETE' }), []);
    });

    it('with the answer "y" to the deletion of a cluster, should print an error without deleting', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      envMock.set('AI_AGENT', 'opencode');
      await apiMock.respond('GET', K8S_CLUSTER_PATH, 200, K8S_CLUSTER);
      await apiMock.respond('DELETE', K8S_CLUSTER_PATH, 204);

      const result = await runClever(['k8s', 'delete', K8S_ID, '--org', ORGANISATION_FOO.id], { stdin: 'y\n' });

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '⚠️  The Network Group of the cluster is deleted with it, when it was created with the cluster.',
        stderrText: CONFIRMATION_ERROR,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'DELETE' }), []);
    });

    it('with missing values, should print an error with every missing option', async () => {
      envMock.set('AI_AGENT', 'opencode');

      const result = await runClever(['oauth-consumers', 'create', 'my-consumer', '--url', 'https://example.com']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs values that are missing. Use --description, --picture, --base-url, --rights with values the user gave or approved.',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a value typed to update a consumer, should print an error with an example of option', async () => {
      envMock.set('AI_AGENT', 'opencode');
      await mockGetOauthConsumer();
      await apiMock.respond('PUT', '/v2/organisations/:ownerId/consumers/:key', 200, OAUTH_CONSUMER);

      const result = await runClever(['oauth-consumers', 'update', OAUTH_CONSUMER.key], { stdin: 'new-name\n' });

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs a value to update. Use at least one option, such as --url, with a value the user gave or approved.',
      });
      assertApiCalls((await apiMock.getCalls()).filter({ method: 'PUT' }), []);
    });

    it('with no value to update, should print an error with an example of option', async () => {
      envMock.set('AI_AGENT', 'opencode');

      const result = await runClever(['orgs', 'update', ORGANISATION_FOO.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs a value to update. Use at least one option, such as --name, with a value the user gave or approved.',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with a version to choose, should print an error with the option to use', async () => {
      fsMock.writeExperimentalFeaturesFile({ operators: true });
      envMock.set('AI_AGENT', 'opencode');
      const path = `/v4/addon-providers/addon-keycloak/addons/${KEYCLOAK_ID}/version`;
      await apiMock.respond('GET', `${path}/check`, 200, VERSIONS);
      await apiMock.respond('POST', `${path}/update`, 200, {});

      const result = await runClever(['keycloak', 'version', 'update', KEYCLOAK_ID]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs a choice the user made or approved. Use --target <version> to update directly.',
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: `${path}/check` }]);
    });

    it('with a password typed, should print an error', async () => {
      envMock.set('AI_AGENT', 'opencode');
      await apiMock.respond('GET', '/v2/self', 200, { ...USER_SELF, hasPassword: true });

      const result = await runClever(['tokens', 'create', 'my-token'], { stdin: 'password\n' });

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs the password of the account. The user has to run it in their own terminal.',
      });
    });

    it('with clever login, should print an error without waiting for the user', async () => {
      envMock.set('AI_AGENT', 'opencode');

      const result = await runClever(['login']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] This command needs the user to log in from their browser. They have to run it in their own terminal.',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with clever login, a token and a secret, should log in', async () => {
      envMock.set('AI_AGENT', 'opencode');
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);

      const result = await runClever(['login', '--token', 'my-token', '--secret', 'my-secret']);

      assert.strictEqual(result.exitCode, 0);
      assert.match(result.stdout, /Login successful as/);
    });

    describe('ssh', () => {
      const SSH_AUTH_PARAMS = '-o PreferredAuthentications=publickey -o PasswordAuthentication=no';
      const SSH_TARGET = `ssh@gateway.example.com ${INSTANCE_NODE_1.id}`;

      /** Link an application with one instance, and put a fake ssh first in the PATH: it prints its arguments and fails. */
      async function mockSsh() {
        fsMock.write('bin/ssh', '#!/bin/sh\necho "$@"\nexit 255\n');
        fs.chmodSync(fsMock.getPath('bin/ssh'), 0o755);
        fsMock.writeAppConfigFile('myapp', { apps: [LINKED_APP_NODE] });
        fsMock.setCwd('myapp');
        envMock.set({ PATH: fsMock.getPath('bin'), SSH_GATEWAY: 'ssh@gateway.example.com' });
        await apiMock.respond(
          'GET',
          `/v4/orchestration/organisations/${APP_NODE.ownerId}/applications/${APP_NODE.id}/instances`,
          200,
          rawOrchestrationInstances([INSTANCE_NODE_1]),
        );
      }

      it('should run ssh in batch mode and exit with its code', async () => {
        envMock.set('AI_AGENT', 'opencode');
        await mockSsh();

        const result = await runClever(['ssh']);

        assertCleverResult(result, {
          exitCode: 255,
          stdoutText: `${SSH_AUTH_PARAMS} -o BatchMode=yes -t ${SSH_TARGET}`,
        });
      });

      it('with --command, should run ssh in batch mode and exit with its code', async () => {
        envMock.set('AI_AGENT', 'opencode');
        await mockSsh();

        const result = await runClever(['ssh', '--command', 'ls']);

        assert.strictEqual(result.exitCode, 255);
        assert.match(result.stderr, new RegExp(`${SSH_AUTH_PARAMS} -o BatchMode=yes ${SSH_TARGET}`));
      });
    });
  });

  describe('Browser', () => {
    it('with a Console page, should print its URL without opening it', async () => {
      envMock.set({ AI_AGENT: 'opencode', CONSOLE_URL: 'https://console.example.com' });

      const result = await runClever(['emails', 'open']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: 'URL to open in a browser: https://console.example.com/users/me/emails',
      });
    });
  });
});
