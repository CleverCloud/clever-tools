import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { encodePathSegment } from './encode-path-segment.js';

describe('encodePathSegment', () => {
  it('with characters that would cut or extend the path, should encode them', () => {
    assert.equal(encodePathSegment('kubernetes_xxx#tags'), 'kubernetes_xxx%23tags');
    assert.equal(encodePathSegment('app_xxx?force=true'), 'app_xxx%3Fforce%3Dtrue');
    assert.equal(encodePathSegment('team/web'), 'team%2Fweb');
    assert.equal(encodePathSegment('a\\b'), 'a%5Cb');
  });

  it('with commas, spaces, colons and non ASCII characters, should encode them', () => {
    assert.equal(encodePathSegment('project:my app, v2'), 'project%3Amy%20app%2C%20v2');
    assert.equal(encodePathSegment('équipe'), '%C3%A9quipe');
  });

  it('with dots that are not a whole dot segment, should keep them', () => {
    assert.equal(encodePathSegment('...'), '...');
    assert.equal(encodePathSegment('a..b'), 'a..b');
    assert.equal(encodePathSegment('.hidden'), '.hidden');
  });

  it('with a value encoded by it, should keep the path segment as it is once resolved by a URL parser', () => {
    for (const value of ['kubernetes_xxx#tags', 'app_xxx?force=true', 'team/web', '...']) {
      const url = new URL(`https://api.example.com/v2/resources/${encodePathSegment(value)}/tags`);
      assert.equal(url.pathname, `/v2/resources/${encodePathSegment(value)}/tags`);
      assert.equal(url.hash, '');
      assert.equal(url.search, '');
    }
  });

  it('with "." or "..", should throw', () => {
    for (const value of ['.', '..']) {
      assert.throws(() => encodePathSegment(value), {
        message: `"${value}" cannot be sent in the path of a request: "." and ".." have a special meaning in URLs`,
      });
    }
  });
});
