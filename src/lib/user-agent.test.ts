import assert from 'node:assert';
import { describe, it } from 'node:test';
import { formatUserAgent } from './user-agent.js';

describe('formatUserAgent', () => {
  it('without an AI agent, should return the CLI and its version', () => {
    assert.strictEqual(formatUserAgent('1.2.3', null), 'clever-tools/1.2.3');
  });

  it('with a version holding characters that are not safe in an HTTP header, should replace them', () => {
    assert.strictEqual(formatUserAgent('preview-my€ branch', null), 'clever-tools/preview-my-branch');
  });

  it('with an AI agent, should add its name', () => {
    assert.strictEqual(formatUserAgent('1.2.3', 'opencode'), 'clever-tools/1.2.3 agent/opencode');
  });
});
