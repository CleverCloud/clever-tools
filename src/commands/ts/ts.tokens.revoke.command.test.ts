import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { ADDON_MATERIA_TS } from '../../../test/fixtures/addon.ts';
import { MATERIA_TS_TOKEN_GRAFANA, MATERIA_TS_TOKEN_MANAGED_WRITE } from '../../../test/fixtures/materia-ts.ts';
import { rawSummary } from '../../../test/fixtures/summary.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const TOKENS_PATH = `/tenants/${USER_SELF.id}/materiats/${ADDON_MATERIA_TS.realId}/tokens`;

describe('clever ts tokens revoke', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with --yes, should revoke the token and print the success message', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('DELETE', `${TOKENS_PATH}/${MATERIA_TS_TOKEN_GRAFANA.id}`, 204);

      const result = await runClever([
        'ts',
        'tokens',
        'revoke',
        ADDON_MATERIA_TS.name,
        MATERIA_TS_TOKEN_GRAFANA.id,
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `✓ Token ${MATERIA_TS_TOKEN_GRAFANA.id} successfully revoked`,
      });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/summary' },
        { method: 'DELETE', path: `${TOKENS_PATH}/${MATERIA_TS_TOKEN_GRAFANA.id}` },
      ]);
    });

    it.todo('with a terminal and the answer "y", should revoke the token');
    it.todo('with a terminal and the answer "n", should not revoke the token');
  });

  describe('CLI errors', () => {
    it('with something else than a token ID, should exit with code 1', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });

      const result = await runClever(['ts', 'tokens', 'revoke', ADDON_MATERIA_TS.name, 'grafana', '--yes']);

      assertCleverResult(result, { exitCode: 1, usageError: 'token-id: Expected a token ID, tsToken_…' });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('Environment errors', () => {
    it('with AI_AGENT and without --yes, should say that the user must confirm and revoke nothing', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      envMock.set('AI_AGENT', 'opencode');
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));

      const result = await runClever(['ts', 'tokens', 'revoke', ADDON_MATERIA_TS.name, MATERIA_TS_TOKEN_GRAFANA.id]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] This command needs the confirmation of the user. Once they have agreed, use --yes.',
      });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: '/v2/summary' }]);
    });
  });

  describe('HTTP errors', () => {
    it('with a managed token, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ ts: true });
      await apiMock.respond('GET', '/v2/summary', 200, rawSummary({ user: { addons: [ADDON_MATERIA_TS] } }));
      await apiMock.respond('DELETE', `${TOKENS_PATH}/${MATERIA_TS_TOKEN_MANAGED_WRITE.id}`, 409, {
        code: 'clever.materiats.token.managed',
        context: { tokenId: MATERIA_TS_TOKEN_MANAGED_WRITE.id },
        error: `The token '${MATERIA_TS_TOKEN_MANAGED_WRITE.id}' is managed by the platform: it is renewed and revoked with the add-on, never by a customer.`,
        requestId: '00000000000000000000000000000000-0000000000000000',
      });

      const result = await runClever([
        'ts',
        'tokens',
        'revoke',
        ADDON_MATERIA_TS.name,
        MATERIA_TS_TOKEN_MANAGED_WRITE.id,
        '--yes',
      ]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The token '${MATERIA_TS_TOKEN_MANAGED_WRITE.id}' is managed by the platform: it is renewed and revoked with the add-on, never by a customer.`,
      });
    });
  });
});
