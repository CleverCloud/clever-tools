import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type CommandTree, findDisabledCommand } from './find-disabled-command.js';

const COMMANDS: CommandTree = {
  env: [{ description: 'env' }, { set: { description: 'env set' } }],
  help: { description: 'help' },
  k8s: [
    { description: 'k8s', featureFlag: 'k8s' },
    { nodegroups: [{ description: 'k8s nodegroups', featureFlag: 'k8s' }, { list: { description: 'list' } }] },
  ],
  members: [
    { description: 'members' },
    {
      list: { description: 'members list' },
      tags: [{ description: 'members tags', featureFlag: 'tags' }, { list: { description: 'members tags list' } }],
    },
  ],
  status: { description: 'status' },
  tags: [{ description: 'tags', featureFlag: 'tags' }, { list: { description: 'tags list' } }],
};

const NOTHING_ENABLED = { isFeatureEnabled: () => false, canEnableFeature: () => true };
const EVERYTHING_ENABLED = { isFeatureEnabled: () => true, canEnableFeature: () => true };
const NOTHING_DECLARED = { isFeatureEnabled: () => false, canEnableFeature: () => false };

describe('findDisabledCommand', () => {
  it('with a root command behind a disabled flag, should return its path and flag', () => {
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags'], NOTHING_ENABLED), { path: ['tags'], featureFlag: 'tags' });
  });

  it('with a subcommand of a disabled root command, should return the root command', () => {
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', 'list', 'app_xxx'], NOTHING_ENABLED), {
      path: ['tags'],
      featureFlag: 'tags',
    });
    assert.deepEqual(findDisabledCommand(COMMANDS, ['k8s', 'nodegroups', 'list'], NOTHING_ENABLED), {
      path: ['k8s'],
      featureFlag: 'k8s',
    });
  });

  it('with a disabled subcommand of an enabled command, should return the path of the subcommand', () => {
    assert.deepEqual(findDisabledCommand(COMMANDS, ['members', 'tags', 'list', 'my-org'], NOTHING_ENABLED), {
      path: ['members', 'tags'],
      featureFlag: 'tags',
    });
  });

  it('with the flag enabled, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['tags', 'list'], EVERYTHING_ENABLED), null);
    assert.equal(findDisabledCommand(COMMANDS, ['members', 'tags', 'list'], EVERYTHING_ENABLED), null);
  });

  it('with a flag that cannot be enabled, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['tags', 'list'], NOTHING_DECLARED), null);
  });

  it('with commands that have no flag, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['members', 'list'], NOTHING_ENABLED), null);
    assert.equal(findDisabledCommand(COMMANDS, [], NOTHING_ENABLED), null);
  });

  it('with the name of a disabled command as an argument of another command, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['env', 'set', 'tags', 'value'], NOTHING_ENABLED), null);
  });

  it('with a word that is not a command before the name of a disabled one, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['unknown', 'tags'], NOTHING_ENABLED), null);
  });

  it('with a name inherited from Object.prototype, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['constructor'], NOTHING_ENABLED), null);
  });
});
