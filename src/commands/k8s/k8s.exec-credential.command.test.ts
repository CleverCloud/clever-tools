import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { KUBERNETES_CLUSTER, rawKubeconfig } from '../../../test/fixtures/kubernetes.ts';
import { ORGANISATION_FOO } from '../../../test/fixtures/organisation.ts';
import { assertApiCalls } from '../../../test/lib/api/assert-api-calls.ts';
import { type ClientCertificate, createClientCertificate } from '../../../test/lib/crypto/client-certificate.ts';
import { assertNoFile } from '../../../test/lib/fs/assert-file.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';

const KUBECONFIG_PATH = `/v4/kubernetes/organisations/${ORGANISATION_FOO.id}/clusters/${KUBERNETES_CLUSTER.id}/kubeconfig.yaml`;
/** What kubectl runs, with a kubeconfig of `clever k8s get-kubeconfig --exec` */
const EXEC_CREDENTIAL = ['k8s', 'exec-credential', KUBERNETES_CLUSTER.id, '--org', ORGANISATION_FOO.id];
const CACHE_DIR = '.cache/clever-cloud/k8s-credentials';

/** Date in some hours, to the second as in a certificate */
function inHours(hours: number): Date {
  return new Date(Math.floor(Date.now() / 1000 + hours * 3600) * 1000);
}

function execCredential({ certificate, key }: ClientCertificate, expirationDate: Date): object {
  return {
    apiVersion: 'client.authentication.k8s.io/v1',
    kind: 'ExecCredential',
    status: {
      expirationTimestamp: expirationDate.toISOString(),
      clientCertificateData: certificate,
      clientKeyData: key,
    },
  };
}

describe('clever k8s exec-credential', () => {
  const { apiMock, envMock, fsMock, runClever } = setupCleverSandbox();

  /** Answers a kubeconfig with this certificate */
  function mockGetKubeconfig(certificate: ClientCertificate) {
    const headers = { 'content-type': 'application/x-yaml' };
    const body = rawKubeconfig(KUBERNETES_CLUSTER, certificate);
    return apiMock.respond({ method: 'GET', path: KUBECONFIG_PATH, status: 200, headers, body });
  }

  /** Runs the command once, which caches this certificate, then forgets the mocks and the calls of this run */
  async function cacheCertificate(certificate: ClientCertificate, options: Array<string> = []) {
    await mockGetKubeconfig(certificate);
    const { exitCode } = await runClever([...EXEC_CREDENTIAL, ...options]);
    assert.equal(exitCode, 0);
    await apiMock.reset();
  }

  describe('Happy path', () => {
    it('should print a certificate valid 1 hour, and keep it in a file only the user can read', async () => {
      const expirationDate = inHours(1);
      const certificate = createClientCertificate(expirationDate);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await mockGetKubeconfig(certificate);

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
      assertApiCalls(await apiMock.getCalls(), [{ method: 'GET', path: KUBECONFIG_PATH, query: { validity: 'PT1H' } }]);
      const [file, ...otherFiles] = fs.readdirSync(fsMock.getPath(CACHE_DIR));
      assert.deepEqual(otherFiles, []);
      assert.equal(fs.statSync(fsMock.getPath(CACHE_DIR)).mode & 0o777, 0o700);
      assert.equal(fs.statSync(fsMock.getPath(`${CACHE_DIR}/${file}`)).mode & 0o777, 0o600);
    });

    it('with CLEVER_VERBOSE, should print the debug logs on stderr', async () => {
      const expirationDate = inHours(1);
      const certificate = createClientCertificate(expirationDate);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      envMock.set('CLEVER_VERBOSE', '1');
      await mockGetKubeconfig(certificate);

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: execCredential(certificate, expirationDate),
        stderrMatch: /^\[DEBUG\] GET .*kubeconfig\.yaml/m,
      });
      assert.doesNotMatch(result.stderr, /PRIVATE KEY|client-key-data/);
    });

    it('on a machine whose clock is one hour late, should print the certificate', async () => {
      const expirationDate = inHours(2);
      const certificate = createClientCertificate(expirationDate, inHours(1));
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await mockGetKubeconfig(certificate);

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
    });

    it('with a connection that stays open, should end once the certificate is printed', async () => {
      const expirationDate = inHours(1);
      const certificate = createClientCertificate(expirationDate);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      // A timer holds the process, as the connection to a proxy that never answers does, without waiting for the timeout
      envMock.set('NODE_OPTIONS', '--import=data:text/javascript,setInterval(()=>{},60000)');
      await mockGetKubeconfig(certificate);

      const result = await runClever(EXEC_CREDENTIAL, { timeout: 10_000 });

      assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
    });

    it('when the certificate cannot be cached, should print it with a warning', async () => {
      const expirationDate = inHours(1);
      const certificate = createClientCertificate(expirationDate);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      fsMock.write('.cache/clever-cloud', 'a file where the CLI expects a directory');
      await mockGetKubeconfig(certificate);

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutJson: execCredential(certificate, expirationDate),
        stderrMatch: /^\[WARN\] Cannot cache the Kubernetes credential, the next kubectl command will get a new one: /,
      });
    });

    describe('with a cached certificate', () => {
      it('should print it without calling the API', async () => {
        const expirationDate = inHours(0.5);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(cachedCertificate, expirationDate) });
        assertApiCalls(await apiMock.getCalls(), []);
      });

      it('with another --validity, should print a new one', async () => {
        const expirationDate = inHours(8);
        const certificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(createClientCertificate(inHours(1)));
        await mockGetKubeconfig(certificate);

        const result = await runClever([...EXEC_CREDENTIAL, '--validity', 'PT8H']);

        assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
      });

      it('and a more recent one for another --validity, should still print it without calling the API', async () => {
        const expirationDate = inHours(1);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);
        await cacheCertificate(createClientCertificate(inHours(8)), ['--validity', 'PT8H']);

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(cachedCertificate, expirationDate) });
        assertApiCalls(await apiMock.getCalls(), []);
      });

      it('with another account, should print a new one', async () => {
        const expirationDate = inHours(1);
        const certificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(createClientCertificate(inHours(1)));
        envMock.set({ CLEVER_TOKEN: 'ANOTHER_TOKEN', CLEVER_SECRET: 'ANOTHER_SECRET' });
        await mockGetKubeconfig(certificate);

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
      });
    });

    // Less than 20 % of the hour remains
    describe('with a cached certificate to renew', () => {
      it('should print a new one', async () => {
        const expirationDate = inHours(1);
        const certificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(createClientCertificate(inHours(0.15)));
        await mockGetKubeconfig(certificate);

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, { exitCode: 0, stdoutJson: execCredential(certificate, expirationDate) });
      });

      it('when the API is unreachable, should print the cached one with a warning', async () => {
        const expirationDate = inHours(0.1);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);
        // A closed port: the API host stays the same, but no call reaches it
        envMock.set('http_proxy', 'http://127.0.0.1:2');

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, {
          exitCode: 0,
          stdoutJson: execCredential(cachedCertificate, expirationDate),
          stderrText: `[WARN] Could not renew the Kubernetes credential (fetch failed (ECONNREFUSED)), using the current one until ${expirationDate.toISOString()}`,
        });
      });

      it('when the API answers 503, should print the cached one with a warning', async () => {
        const expirationDate = inHours(0.1);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);
        await apiMock.respond('GET', KUBECONFIG_PATH, 503);

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, {
          exitCode: 0,
          stdoutJson: execCredential(cachedCertificate, expirationDate),
          stderrText: `[WARN] Could not renew the Kubernetes credential (HTTP 503), using the current one until ${expirationDate.toISOString()}`,
        });
      });

      it('when the kubeconfig is not available (412), should print the cached one with a warning', async () => {
        const expirationDate = inHours(0.1);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);
        await apiMock.respond('GET', KUBECONFIG_PATH, 412, {
          code: 'clever.kubernetes.kubeconfig-unavailable',
          message: `Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying`,
        });

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, {
          exitCode: 0,
          stdoutJson: execCredential(cachedCertificate, expirationDate),
          stderrText: `[WARN] Could not renew the Kubernetes credential (Kubeconfig not available: cluster ${KUBERNETES_CLUSTER.id} status is Deploying, check its status with clever k8s get ${KUBERNETES_CLUSTER.id} --org "${ORGANISATION_FOO.id}"), using the current one until ${expirationDate.toISOString()}`,
        });
      });

      it('when a captive portal answers instead of the API, should print the cached one with a warning', async () => {
        const expirationDate = inHours(0.1);
        const cachedCertificate = createClientCertificate(expirationDate);
        fsMock.writeExperimentalFeaturesFile({ k8s: true });
        await cacheCertificate(cachedCertificate);
        await apiMock.respond({
          method: 'GET',
          path: KUBECONFIG_PATH,
          status: 200,
          headers: { 'content-type': 'text/html' },
          body: '<html><body>Sign in to the Wi-Fi network</body></html>',
        });

        const result = await runClever(EXEC_CREDENTIAL);

        assertCleverResult(result, {
          exitCode: 0,
          stdoutJson: execCredential(cachedCertificate, expirationDate),
          stderrText: `[WARN] Could not renew the Kubernetes credential (Cannot read "client-certificate-data" in the kubeconfig returned by the API, try again with the latest clever-tools), using the current one until ${expirationDate.toISOString()}`,
        });
      });
    });
  });

  describe('CLI errors', () => {
    it('with an invalid --validity, should fail with a usage error on stderr without calling the API', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever([...EXEC_CREDENTIAL, '--validity', 'tomorrow']);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /^validity: Invalid duration: "tomorrow"/ });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with --org before the command, should also print a usage error on stderr', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });

      const result = await runClever(['--org', ORGANISATION_FOO.id, 'k8s', 'exec-credential']);

      assertCleverResult(result, { exitCode: 1, stderrMatch: /^cluster-id\|cluster-name: missing value/ });
      assertApiCalls(await apiMock.getCalls(), []);
    });
  });

  describe('Environment errors', () => {
    it('without the k8s feature, should fail with the command that enables it, on stderr', async () => {
      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] clever k8s is an experimental command, enable it with: clever features enable k8s',
      });
      assertApiCalls(await apiMock.getCalls(), []);
    });

    it('with an expired cached certificate, when the API is unreachable, should delete it and fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await cacheCertificate(createClientCertificate(inHours(-1), inHours(-2)));
      envMock.set('http_proxy', 'http://127.0.0.1:2');

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] fetch failed (ECONNREFUSED)' });
      assert.deepEqual(fs.readdirSync(fsMock.getPath(CACHE_DIR)), []);
    });

    it('when the proxy closes the connection, should fail with the reason', async () => {
      const proxy = net.createServer((socket) => socket.once('data', () => socket.end())).listen(0, '127.0.0.1');
      await once(proxy, 'listening');
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      envMock.set('http_proxy', `http://127.0.0.1:${(proxy.address() as net.AddressInfo).port}`);

      const result = await runClever(EXEC_CREDENTIAL);

      proxy.close();
      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] fetch failed (other side closed)' });
    });
  });

  describe('HTTP errors', () => {
    it('with a cached certificate to renew, when the user lost access to the organisation, should delete it and fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await cacheCertificate(createClientCertificate(inHours(0.1)));
      await apiMock.respond('GET', KUBECONFIG_PATH, 403, { id: 403, message: 'Forbidden', type: 'error' });

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, { exitCode: 1, stderrText: '[ERROR] Forbidden' });
      assert.deepEqual(fs.readdirSync(fsMock.getPath(CACHE_DIR)), []);
    });

    it('with a cached certificate to renew, when the token is refused, should delete it and fail', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await cacheCertificate(createClientCertificate(inHours(0.1)));
      await apiMock.respond('GET', KUBECONFIG_PATH, 401, { id: 401, message: 'Unauthorized', type: 'error' });

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: "[ERROR] You're not logged in, use clever login command to connect to your Clever Cloud account",
      });
      assert.deepEqual(fs.readdirSync(fsMock.getPath(CACHE_DIR)), []);
    });
  });

  describe('Blocking API state', () => {
    it('when the API ignores the validity and returns a long-lived certificate, should fail without keeping it', async () => {
      const expirationDate = inHours(36500 * 24);
      fsMock.writeExperimentalFeaturesFile({ k8s: true });
      await mockGetKubeconfig(createClientCertificate(expirationDate));

      const result = await runClever(EXEC_CREDENTIAL);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: `[ERROR] The API returned a certificate valid until ${expirationDate.toISOString()} instead of the short-lived one asked (PT1H): it does not support them yet. The certificate was discarded, get a kubeconfig with a long-lived one with clever k8s get-kubeconfig ${KUBERNETES_CLUSTER.id} --org ${ORGANISATION_FOO.id}`,
      });
      assertNoFile(fsMock.getPath(CACHE_DIR));
    });
  });
});
