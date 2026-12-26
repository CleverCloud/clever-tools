import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever emails remove-all', () => {
  const { apiMock, runClever } = setupCleverSandbox();

  it('requires interactive terminal and exits with code 1 without --yes', async () => {
    const result = await runClever(['emails', 'remove-all']);

    assertCleverResult(result, {
      exitCode: 1,
      stderrText: '[ERROR] This command requires an interactive terminal. Use --yes to skip the confirmation.',
    });

    assertApiCalls(await apiMock.getCalls(), []);
  });
});
