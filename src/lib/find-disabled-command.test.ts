import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type CommandTree, findDisabledCommand, findDisabledOption } from './find-disabled-command.js';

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
      list: {
        description: 'members list',
        options: {
          format: { name: 'format', aliases: ['F'] },
          tags: { name: 'tag', aliases: ['t'], featureFlag: 'tags' },
        },
      },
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

describe('findDisabledOption', () => {
  const MEMBERS_LIST = ['members', 'list', 'my-org'];

  it('with an option behind a disabled flag, should return the command, the option and the flag', () => {
    const expected = { path: ['members', 'list'], option: 'tag', featureFlag: 'tags' };
    assert.deepEqual(findDisabledOption(COMMANDS, MEMBERS_LIST, ['tag'], NOTHING_ENABLED), expected);
    assert.deepEqual(findDisabledOption(COMMANDS, MEMBERS_LIST, ['format', 't'], NOTHING_ENABLED), expected);
  });

  it('with the flag enabled, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, MEMBERS_LIST, ['tag'], EVERYTHING_ENABLED), null);
  });

  it('with an option whose flag cannot be enabled before one whose flag can, should return the second one', () => {
    const commands: CommandTree = {
      list: {
        description: 'list',
        options: {
          foo: { name: 'foo', featureFlag: 'undeclared' },
          tags: { name: 'tag', featureFlag: 'tags' },
        },
      },
    };
    const context = { isFeatureEnabled: () => false, canEnableFeature: (flag: string) => flag === 'tags' };
    assert.deepEqual(findDisabledOption(commands, ['list'], ['foo', 'tag'], context), {
      path: ['list'],
      option: 'tag',
      featureFlag: 'tags',
    });
    assert.equal(findDisabledOption(commands, ['list'], ['foo'], context), null);
  });

  it('with options that have no flag, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, MEMBERS_LIST, ['F', 'unknown'], NOTHING_ENABLED), null);
  });

  it('with the option on a command that does not have it, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, ['status'], ['tag'], NOTHING_ENABLED), null);
  });

  it('with a command behind a disabled flag, should return null and leave it to findDisabledCommand', () => {
    assert.equal(findDisabledOption(COMMANDS, ['tags', 'list'], ['tag'], NOTHING_ENABLED), null);
  });

  it('with no command, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, [], ['tag'], NOTHING_ENABLED), null);
  });
});
