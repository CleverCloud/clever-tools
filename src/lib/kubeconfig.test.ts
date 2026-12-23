import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { KUBERNETES_CLUSTER, rawKubeconfig } from '../../test/fixtures/kubernetes.ts';
import { createClientCertificate } from '../../test/lib/crypto/client-certificate.ts';
import { readClientCredential } from './kubeconfig.js';

const START_DATE = new Date('2100-01-01T00:00:00Z');
const EXPIRATION_DATE = new Date('2100-01-01T08:00:00Z');
const CREDENTIAL = createClientCertificate(EXPIRATION_DATE, START_DATE);
const KUBECONFIG = rawKubeconfig(KUBERNETES_CLUSTER, CREDENTIAL);
const KEY_DATA = Buffer.from(CREDENTIAL.key).toString('base64');

describe('readClientCredential()', () => {
  it('with the kubeconfig of the API, should return the certificate, its key and its validity', () => {
    assert.deepEqual(readClientCredential(KUBECONFIG), {
      clientCertificate: CREDENTIAL.certificate,
      clientKey: CREDENTIAL.key,
      startDate: START_DATE,
      expirationDate: EXPIRATION_DATE,
    });
  });

  for (const [name, value] of Object.entries({
    'double-quoted': `"${KEY_DATA}"`,
    'single-quoted': `'${KEY_DATA}'`,
  })) {
    it(`with a ${name} value and Windows line endings, should read it`, () => {
      const kubeconfig = KUBECONFIG.replace(KEY_DATA, value).replaceAll('\n', '\r\n');

      assert.equal(readClientCredential(kubeconfig).clientKey, CREDENTIAL.key);
    });
  }

  for (const [name, kubeconfig] of Object.entries({
    'no private key': KUBECONFIG.replace(/^.*client-key-data.*\n/m, ''),
    'two private keys': `${KUBECONFIG}    client-key-data: ${KEY_DATA}\n`,
    'a private key in a YAML block': KUBECONFIG.replace(KEY_DATA, `|\n      ${KEY_DATA}`),
    'a private key in an unclosed quote': KUBECONFIG.replace(KEY_DATA, `"${KEY_DATA}`),
    'a private key followed by a comment': KUBECONFIG.replace(KEY_DATA, `${KEY_DATA} # comment`),
  })) {
    it(`with ${name}, should fail without printing any key`, () => {
      assert.throws(() => readClientCredential(kubeconfig), {
        message:
          'Cannot read "client-key-data" in the kubeconfig returned by the API, try again with the latest clever-tools',
      });
    });
  }

  for (const [name, kubeconfig] of Object.entries({
    'a certificate that is not one': KUBECONFIG.replace(/(client-certificate-data: ).*/, '$1bm90IGEgY2VydGlmaWNhdGU='),
    'the private key of another certificate': KUBECONFIG.replace(
      KEY_DATA,
      Buffer.from(createClientCertificate(EXPIRATION_DATE).key).toString('base64'),
    ),
    'a truncated private key': KUBECONFIG.replace(KEY_DATA, KEY_DATA.slice(0, 80)),
  })) {
    it(`with ${name}, should fail`, () => {
      assert.throws(() => readClientCredential(kubeconfig), {
        message: 'The kubeconfig returned by the API does not hold a valid client certificate with its private key',
      });
    });
  }
});
