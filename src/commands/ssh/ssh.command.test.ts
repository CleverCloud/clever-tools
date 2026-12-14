import fs from 'node:fs';
import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { APP_NODE, LINKED_APP_NODE } from '../../../test/fixtures/application.ts';
import { INSTANCE_NODE_1, rawOrchestrationInstances } from '../../../test/fixtures/instance.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

describe('clever ssh', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  describe('Environment errors', () => {
    it('with an interactive session that fails, should exit with the code of ssh', async () => {
      // A fake ssh, first in the PATH: it prints its arguments and fails
      fsMock.write('bin/ssh', '#!/bin/sh\necho "$@"\nexit 255\n');
      fs.chmodSync(fsMock.getPath('bin/ssh'), 0o755);
      envMock.set({ PATH: fsMock.getPath('bin'), SSH_GATEWAY: 'ssh@gateway.example.com' });
      fsMock.writeAppConfigFile('myapp', { apps: [LINKED_APP_NODE] });
      fsMock.setCwd('myapp');
      await apiMock.respond(
        'GET',
        `/v4/orchestration/organisations/${APP_NODE.ownerId}/applications/${APP_NODE.id}/instances`,
        200,
        rawOrchestrationInstances([INSTANCE_NODE_1]),
      );

      const result = await runClever(['ssh']);

      assertCleverResult(result, {
        exitCode: 255,
        stdoutText: `-o PreferredAuthentications=publickey -o PasswordAuthentication=no -t ssh@gateway.example.com ${INSTANCE_NODE_1.id}`,
      });
    });
  });
});
