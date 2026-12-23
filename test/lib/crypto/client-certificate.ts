import { generateKeyPairSync, sign } from 'node:crypto';

export interface ClientCertificate {
  /** PEM */
  certificate: string;
  /** PEM */
  key: string;
}

const SEQUENCE = 0x30;
const SET = 0x31;
const INTEGER = 0x02;
const BIT_STRING = 0x03;
const OBJECT_IDENTIFIER = 0x06;
const UTF8_STRING = 0x0c;
const GENERALIZED_TIME = 0x18;

/** Node.js reads certificates but does not create any: just enough DER for a self-signed one, with an Ed25519 key. */
function der(tag: number, ...contents: Array<Buffer>): Buffer {
  const content = Buffer.concat(contents);
  // DER wants the shortest form of the length, on one byte after 0x81 here: these certificates hold less than 256 bytes
  const length = content.length < 0x80 ? [content.length] : [0x81, content.length];
  return Buffer.concat([Buffer.from([tag, ...length]), content]);
}

function generalizedTime(date: Date): Buffer {
  return der(GENERALIZED_TIME, Buffer.from(`${date.toISOString().replace(/\D/g, '').slice(0, 14)}Z`));
}

/**
 * Create a self-signed certificate with its private key.
 * @param expirationDate - End of its validity, to the second
 * @param startDate - Start of its validity, to the second. Five minutes ago by default: certificate authorities
 *   backdate it, for the clients whose clock is late
 */
export function createClientCertificate(
  expirationDate: Date,
  startDate = new Date(Date.now() - 5 * 60 * 1000),
): ClientCertificate {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const ed25519 = der(SEQUENCE, der(OBJECT_IDENTIFIER, Buffer.from('2b6570', 'hex')));
  const commonName = der(OBJECT_IDENTIFIER, Buffer.from('550403', 'hex'));
  const name = der(SEQUENCE, der(SET, der(SEQUENCE, commonName, der(UTF8_STRING, Buffer.from('admin')))));
  const content = der(
    SEQUENCE,
    der(INTEGER, Buffer.from([1])),
    ed25519,
    name,
    der(SEQUENCE, generalizedTime(startDate), generalizedTime(expirationDate)),
    name,
    publicKey.export({ type: 'spki', format: 'der' }),
  );
  const signature = der(BIT_STRING, Buffer.from([0]), sign(null, content, privateKey));
  const base64 = der(SEQUENCE, content, ed25519, signature).toString('base64');
  return {
    certificate: `-----BEGIN CERTIFICATE-----\n${base64.replace(/(.{64})(?=.)/g, '$1\n')}\n-----END CERTIFICATE-----\n`,
    key: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  };
}
