import assert from 'node:assert';
import { describe, it } from 'node:test';
import { parseAiAgent } from './ai-agent.js';

describe('parseAiAgent', () => {
  it('with no value, should return null', () => {
    assert.strictEqual(parseAiAgent(undefined), null);
    assert.strictEqual(parseAiAgent(''), null);
    assert.strictEqual(parseAiAgent('  '), null);
  });

  it('with a value that disables the detection, should return null', () => {
    for (const value of ['0', 'false', 'no', 'off', 'FALSE', ' 0 ']) {
      assert.strictEqual(parseAiAgent(value), null, value);
    }
  });

  it('with a name, should return it', () => {
    for (const value of ['claude-code_2-1-120_agent', 'github_copilot_vscode_agent', 'opencode', 'agent-1.2']) {
      assert.strictEqual(parseAiAgent(value), value);
    }
  });

  it('with a value that is not a name, should return unknown', () => {
    for (const value of ['1', 'true', 'yes', 'ON', '@@@']) {
      assert.strictEqual(parseAiAgent(value), 'unknown', value);
    }
  });

  it('with characters that are not safe in an HTTP header, should replace them', () => {
    assert.strictEqual(parseAiAgent('devin@1'), 'devin-1');
    assert.strictEqual(parseAiAgent('agent\r\nX-Header: value'), 'agent-X-Header-value');
    assert.strictEqual(parseAiAgent('(agént)'), 'ag-nt');
  });

  it('with a long value, should truncate it', () => {
    assert.strictEqual(parseAiAgent('a'.repeat(100)), 'a'.repeat(64));
  });
});
