import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_QUOTA, KUBERNETES_USAGE } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const OWNER_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}`;

describe('clever k8s quota', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('with a quota in decimal GB, should print the quota, the usage and the remaining in GB, in human format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/quota`, 200, KUBERNETES_QUOTA);
      await apiMock.respond('GET', `${OWNER_PATH}/usage`, 200, KUBERNETES_USAGE);

      const result = await runClever(['k8s', 'quota']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          ┌─────────┬───────────┬───────────┬───────────┐
          │ (index) │ Quota     │ Usage     │ Remaining │
          ├─────────┼───────────┼───────────┼───────────┤
          │ Max CPU │ '40 vCPU' │ '12 vCPU' │ '28 vCPU' │
          │ Max RAM │ '40 GB'   │ '16 GB'   │ '24 GB'   │
          └─────────┴───────────┴───────────┴───────────┘
        `,
      });
    });

    it('with a quota in binary GiB, should convert it to GB, in json format', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/quota`, 200, {
        ...KUBERNETES_QUOTA,
        quotas: [
          KUBERNETES_QUOTA.quotas[0],
          {
            type: 'RamMaxUsage',
            information: { name: 'Information', number: 32.0, unit: 'GiB', readable: '32.0 GiB' },
          },
        ],
      });
      await apiMock.respond('GET', `${OWNER_PATH}/usage`, 200, KUBERNETES_USAGE);

      const result = await runClever(['k8s', 'quota', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: {
          cpu: { unit: 'vCPU', quota: 40, used: 12, remaining: 28 },
          ram: { unit: 'GB', quota: 34.359738368, used: 16, remaining: 18.359738368 },
        },
      });
    });
  });

  describe('Blocking API state', () => {
    it('with no RAM quota from the API, should fail rather than print an unlimited quota', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/quota`, 200, {
        ...KUBERNETES_QUOTA,
        quotas: [KUBERNETES_QUOTA.quotas[0]],
      });
      await apiMock.respond('GET', `${OWNER_PATH}/usage`, 200, KUBERNETES_USAGE);

      const result = await runClever(['k8s', 'quota', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '',
        stderrText: '[ERROR] The API returned no Kubernetes RAM quota for this organisation',
      });
    });

    it('with a RAM quota in a unit the CLI does not know, should fail rather than guess', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `${OWNER_PATH}/quota`, 200, {
        ...KUBERNETES_QUOTA,
        quotas: [
          KUBERNETES_QUOTA.quotas[0],
          { type: 'RamMaxUsage', information: { name: 'Information', number: 40.0, unit: 'XB', readable: '40.0 XB' } },
        ],
      });
      await apiMock.respond('GET', `${OWNER_PATH}/usage`, 200, KUBERNETES_USAGE);

      const result = await runClever(['k8s', 'quota']);

      assertCleverResult(result, {
        exitCode: 1,
        stdoutText: '',
        stderrText: '[ERROR] Unknown RAM unit in the Kubernetes quota: XB',
      });
    });
  });
});
