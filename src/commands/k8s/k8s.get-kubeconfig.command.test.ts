import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CA_DATA, KUBERNETES_CLUSTER, rawKubeconfig } from '../../../test/fixtures/kubernetes.ts';
import { USER_SELF } from '../../../test/fixtures/user.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { createClientCertificate } from '../../../test/lib/crypto/client-certificate.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const KUBECONFIG_PATH = `/v4/kubernetes/organisations/${USER_SELF.id}/clusters/${KUBERNETES_CLUSTER.id}/kubeconfig.yaml`;
// Flow style: the expected text of a test loses the indentation of its lines
const KUBECONFIG = `apiVersion: v1
kind: Config
clusters: [{ name: my-cluster, cluster: { server: 'https://kubernetes-apiserver_00000000-0000-4000-8000-000000000700.m.ng_00000000-0000-4000-8000-000000000800.cc-ng.cloud' } }]`;

/** Date in some hours, to the second as in a certificate */
function inHours(hours: number): Date {
  return new Date(Math.floor(Date.now() / 1000 + hours * 3600) * 1000);
}

/** Indent a text starting in column 0, for `stdoutText` to keep the indentation of its lines */
function indent(text: string): string {
  return text.replace(/^/gm, '  ');
}

describe('clever k8s get-kubeconfig', () => {
  const { apiMock, fsMock, runClever } = setupCleverSandbox();

  /** Answers the kubeconfig of the cluster */
  function mockGetKubeconfig(body: string) {
    const headers = { 'content-type': 'application/x-yaml' };
    return apiMock.respond({ method: 'GET', path: KUBECONFIG_PATH, status: 200, headers, body });
  }

  describe('Happy path', () => {
    it('with --endpoint network-group, should ask for the kubeconfig of the Network Group address and print it', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond({
        method: 'GET',
        path: KUBECONFIG_PATH,
        status: 200,
        headers: { 'content-type': 'application/x-yaml' },
        body: KUBECONFIG,
      });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--endpoint', 'network-group']);

      assertCleverResult(result, { exitCode: 0, stdoutText: KUBECONFIG });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: KUBECONFIG_PATH, query: { type: 'NETWORKGROUP' } },
      ]);
    });

    it('with --validity, should ask for a certificate valid this long and print the kubeconfig', async () => {
      const kubeconfig = rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(inHours(8)));
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await mockGetKubeconfig(kubeconfig);

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--validity', '8h']);

      assertCleverResult(result, { exitCode: 0, stdoutText: indent(kubeconfig) });
      assertApiCalls(await apiMock.getCalls(), [
        { method: 'GET', path: '/v2/self' },
        { method: 'GET', path: KUBECONFIG_PATH, query: { validity: 'PT28800S' } },
      ]);
    });

    it('with --validity, on a machine whose clock is one hour late, should print the kubeconfig', async () => {
      const kubeconfig = rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(inHours(9), inHours(1)));
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await mockGetKubeconfig(kubeconfig);

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--validity', 'PT8H']);

      assertCleverResult(result, { exitCode: 0, stdoutText: indent(kubeconfig) });
    });

    it('with --exec, should print a kubeconfig without any certificate, for kubectl to get them from the CLI', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`, 200, [KUBERNETES_CLUSTER]);
      await mockGetKubeconfig(rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(inHours(1))));

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.name, '--exec']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          apiVersion: v1
          kind: Config
          clusters:
          - name: "${KUBERNETES_CLUSTER.id}"
            cluster:
              certificate-authority-data: "${KUBERNETES_CA_DATA}"
              server: "${KUBERNETES_CLUSTER.apiServerUrl}"
          contexts:
          - name: "my-cluster@${KUBERNETES_CLUSTER.id}"
            context:
              cluster: "${KUBERNETES_CLUSTER.id}"
              user: "${KUBERNETES_CLUSTER.id}-admin"
          current-context: "my-cluster@${KUBERNETES_CLUSTER.id}"
          users:
          - name: "${KUBERNETES_CLUSTER.id}-admin"
            user:
              exec:
                apiVersion: client.authentication.k8s.io/v1
                interactiveMode: Never
                command: clever
                args:
                - "k8s"
                - "exec-credential"
                - "${KUBERNETES_CLUSTER.id}"
                - "--org"
                - "${USER_SELF.id}"
                - "--endpoint"
                - "public"
                installHint: "This cluster needs the Clever Cloud CLI: install clever-tools (https://www.clever.cloud/developers/doc/cli/install/), then run \\"clever login\\" and \\"clever features enable k8s\\""
        `,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ path: KUBECONFIG_PATH }), [
        { method: 'GET', path: KUBECONFIG_PATH, query: { validity: 'PT1H' } },
      ]);
    });

    it('with --exec, --endpoint and --validity, should pass them on to the command kubectl runs', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await mockGetKubeconfig(rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(inHours(8))));

      const result = await runClever([
        ...['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id],
        ...['--exec', '--endpoint', 'network-group', '--validity', 'PT8H'],
      ]);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutMatch: /- "--endpoint"\n +- "network-group"\n +- "--validity"\n +- "PT8H"\n +installHint/,
      });
      assertApiCalls((await apiMock.getCalls()).filter({ path: KUBECONFIG_PATH }), [
        { method: 'GET', path: KUBECONFIG_PATH, query: { type: 'NETWORKGROUP', validity: 'PT8H' } },
      ]);
    });
  });

  describe('CLI errors', () => {
    it('with an invalid --validity, should fail with a usage error without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--validity', 'tomorrow']);

      assertCleverResult(result, {
        exitCode: 1,
        usageError:
          'validity: Invalid duration: "tomorrow", expect (IS0 8601 duration / a "1h, 1m, 30s" like duration / a positive number in seconds)',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('HTTP errors', () => {
    it('with a --validity out of the bounds of the API, should print the API error', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', KUBECONFIG_PATH, 400, {
        code: 'clever.kubernetes.invalid-kubeconfig-validity',
        message:
          'Invalid value for: query parameter validity (P31D): expected an ISO 8601 duration in whole days, hours, minutes and seconds, from PT5M to P30D, such as PT8H',
      });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--validity', 'P31D']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText:
          '[ERROR] Invalid value for: query parameter validity (P31D): expected an ISO 8601 duration in whole days, hours, minutes and seconds, from PT5M to P30D, such as PT8H',
      });
    });
  });

  describe('Blocking API state', () => {
    it('with the name of a cluster that just started to deploy, should fail with nothing on stdout and point to it by its ID', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await apiMock.respond('GET', `/v4/kubernetes/organisations/${USER_SELF.id}/clusters`, 200, [KUBERNETES_CLUSTER]);
      await apiMock.respond('GET', KUBECONFIG_PATH, 412, {
        code: 'clever.kubernetes.kubeconfig-unavailable',
        message: `Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying`,
      });

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.name]);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying, check its status with clever k8s get ${KUBERNETES_CLUSTER.id}`,
      });
    });

    it('with --exec, when the API ignores the validity, should fail with nothing on stdout', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await mockGetKubeconfig(rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(inHours(36500 * 24))));

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--exec']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrMatch:
          /^\[ERROR\] The API returned a certificate valid until .* instead of the short-lived one asked \(PT1H\)/,
      });
    });

    it('with --validity, when the API ignores it and returns a long-lived certificate, should fail with nothing on stdout', async () => {
      const expirationDate = inHours(36500 * 24);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await apiMock.respond('GET', '/v2/self', 200, USER_SELF);
      await mockGetKubeconfig(rawKubeconfig(KUBERNETES_CLUSTER, createClientCertificate(expirationDate)));

      const result = await runClever(['k8s', 'get-kubeconfig', KUBERNETES_CLUSTER.id, '--validity', 'PT8H']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The API returned a certificate valid until ${expirationDate.toISOString()} instead of the short-lived one asked (PT8H): it does not support them yet. The certificate was discarded, get a kubeconfig with a long-lived one with clever k8s get-kubeconfig ${KUBERNETES_CLUSTER.id} --org ${USER_SELF.id}`,
      });
    });
  });
});
