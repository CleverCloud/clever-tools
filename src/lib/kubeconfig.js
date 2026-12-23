import { createPrivateKey, X509Certificate } from 'node:crypto';

/**
 * @typedef {object} ClientCredential
 * @property {string} clientCertificate - PEM
 * @property {string} clientKey - PEM
 * @property {Date} startDate - Start of the validity of the certificate
 * @property {Date} expirationDate - End of the validity of the certificate
 */

/**
 * Read the client certificate of a kubeconfig of the API, and its private key.
 * @param {string} kubeconfig - YAML
 * @returns {ClientCredential}
 * @throws {Error} If the kubeconfig does not hold one client certificate with its private key
 */
export function readClientCredential(kubeconfig) {
  const clientCertificate = decodeBase64(readField(kubeconfig, 'client-certificate-data'));
  const clientKey = decodeBase64(readField(kubeconfig, 'client-key-data'));
  try {
    const certificate = new X509Certificate(clientCertificate);
    if (certificate.checkPrivateKey(createPrivateKey(clientKey))) {
      const { validFromDate: startDate, validToDate: expirationDate } = certificate;
      return { clientCertificate, clientKey, startDate, expirationDate };
    }
  } catch {
    // Same error as below: the one of OpenSSL does not help
  }
  throw new Error('The kubeconfig returned by the API does not hold a valid client certificate with its private key');
}

/**
 * Read the value of a field that appears once in a kubeconfig of the API.
 *
 * This is not a YAML parser: the kubeconfigs of the API hold one cluster, one user and one context, in block style, so
 * the fields we need have a unique name and a value on a single line. Anything else is refused rather than guessed.
 * @param {string} kubeconfig - YAML
 * @param {string} name
 * @returns {string}
 * @throws {Error} If the field is missing, repeated, or is not a simple string. The message never holds the value,
 *   which can be a private key
 */
function readField(kubeconfig, name) {
  const matches = [...kubeconfig.matchAll(new RegExp(`^(?: |- )*${name}: +(\\S.*)$`, 'gm'))];
  const value = matches.length === 1 ? parseScalar(matches[0][1].trimEnd()) : null;
  if (value == null) {
    throw new Error(
      `Cannot read "${name}" in the kubeconfig returned by the API, try again with the latest clever-tools`,
    );
  }
  return value;
}

/**
 * @param {string} scalar - A YAML value, on a single line
 * @returns {string|null} null unless it is a plain string, a single-quoted one, or a double-quoted one as in JSON
 */
function parseScalar(scalar) {
  if (scalar.startsWith('"')) {
    try {
      return JSON.parse(scalar);
    } catch {
      return null;
    }
  }
  if (scalar.startsWith("'")) {
    return /^'(?:[^']|'')*'$/.test(scalar) ? scalar.slice(1, -1).replaceAll("''", "'") : null;
  }
  // A plain string starts with none of the YAML indicators (block, list, map, alias, tag…), and holds no comment or key.
  // "?", ":" and "-" are indicators only when they stand alone
  const isPlain = !/^(?:[,[\]{}#&*!|>%@`]|[?:-](?: |$))/.test(scalar) && !/ #|: |:$/.test(scalar);
  return isPlain ? scalar : null;
}

/**
 * @param {string} base64
 * @returns {string}
 */
function decodeBase64(base64) {
  return Buffer.from(base64, 'base64').toString('utf8');
}
