import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type CommandTree, findDisabledCommand, getPositionalArgs } from './find-disabled-command.js';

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

const FLAG_NAMES = ['help', '?', 'version', 'V', 'verbose', 'v', 'color', 'yes', 'y'];

const NOTHING_ENABLED = { isFeatureEnabled: () => false, flagNames: FLAG_NAMES };
const EVERYTHING_ENABLED = { isFeatureEnabled: () => true, flagNames: FLAG_NAMES };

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

  it('with options and flags around the commands, should skip them and their values', () => {
    assert.deepEqual(
      findDisabledCommand(COMMANDS, ['--color', 'tags', '-v', 'list', '--format=json'], NOTHING_ENABLED),
      {
        path: ['tags'],
        featureFlag: 'tags',
      },
    );
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', '--help'], NOTHING_ENABLED), {
      path: ['tags'],
      featureFlag: 'tags',
    });
    assert.deepEqual(findDisabledCommand(COMMANDS, ['members', '--org', 'my-org', 'tags'], NOTHING_ENABLED), {
      path: ['members', 'tags'],
      featureFlag: 'tags',
    });
  });

  it('with an option value that is the name of a disabled command, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['--app', 'tags', 'status'], NOTHING_ENABLED), null);
    assert.equal(findDisabledCommand(COMMANDS, ['-a', 'k8s', 'status'], NOTHING_ENABLED), null);
    assert.equal(
      findDisabledCommand(COMMANDS, ['--alias', 'tags', '--format', 'json', 'status'], NOTHING_ENABLED),
      null,
    );
    assert.equal(findDisabledCommand(COMMANDS, ['members', '--format', 'tags', 'list'], NOTHING_ENABLED), null);
  });

  it('with the help command before a disabled command, should return the command', () => {
    assert.deepEqual(findDisabledCommand(COMMANDS, ['help', 'members', 'tags'], NOTHING_ENABLED), {
      path: ['members', 'tags'],
      featureFlag: 'tags',
    });
  });

  it('with --version, should return null as the CLI prints its version first', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['tags', '--version'], NOTHING_ENABLED), null);
    assert.equal(findDisabledCommand(COMMANDS, ['-V', 'tags'], NOTHING_ENABLED), null);
  });

  it('with the flag enabled, should return null', () => {
    assert.equal(findDisabledCommand(COMMANDS, ['tags', 'list'], EVERYTHING_ENABLED), null);
    assert.equal(findDisabledCommand(COMMANDS, ['members', 'tags', 'list'], EVERYTHING_ENABLED), null);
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

  it('with the arguments of the shell completion, should return null', () => {
    const args = ['--autocomplete-index', '2', '--autocomplete-words=clever', '--autocomplete-words=tags'];
    assert.equal(findDisabledCommand(COMMANDS, args, NOTHING_ENABLED), null);
  });
});

// Expected values checked against minimist 1.2.8, which cliparse calls with the flag names as booleans
describe('getPositionalArgs', () => {
  it('with long options, should take the next argument as the value unless the option is a flag', () => {
    assert.deepEqual(getPositionalArgs(['--app', 'tags', 'status', '--yes', 'x'], FLAG_NAMES), {
      words: ['status', 'x'],
      optionNames: ['app', 'yes'],
    });
  });

  it('with an unknown long option, should take the next argument as its value, as minimist does', () => {
    assert.deepEqual(getPositionalArgs(['addon', 'list', '--tag', 'x'], FLAG_NAMES), {
      words: ['addon', 'list'],
      optionNames: ['tag'],
    });
  });

  it('with a flag followed by true or false, should take it as the value', () => {
    assert.deepEqual(getPositionalArgs(['--color', 'false', 'status'], FLAG_NAMES), {
      words: ['status'],
      optionNames: ['color'],
    });
  });

  it('with an option followed by another option, should not take it as the value', () => {
    assert.deepEqual(getPositionalArgs(['--app', '--yes', 'status'], FLAG_NAMES), {
      words: ['status'],
      optionNames: ['app', 'yes'],
    });
  });

  it('with --name=value and --no-name, should not take the next argument', () => {
    assert.deepEqual(getPositionalArgs(['--app=tags', 'status', '--no-color', 'x'], FLAG_NAMES), {
      words: ['status', 'x'],
      optionNames: ['app', 'color'],
    });
  });

  it('with grouped short options, should let only the last one take the next argument', () => {
    assert.deepEqual(getPositionalArgs(['-yv', 'status', '-ya', 'tags', 'list'], FLAG_NAMES), {
      words: ['status', 'list'],
      optionNames: ['y', 'v', 'y', 'a'],
    });
  });

  it('with a short option followed by a number or =value, should take it as the value', () => {
    assert.deepEqual(getPositionalArgs(['-n5', 'scale', '-a=tags', 'status'], FLAG_NAMES), {
      words: ['scale', 'status'],
      optionNames: ['n', 'a'],
    });
  });

  it('with --, should take every following argument as positional', () => {
    assert.deepEqual(getPositionalArgs(['--app', 'x', '--', '--yes', 'tags'], FLAG_NAMES), {
      words: ['--yes', 'tags'],
      optionNames: ['app'],
    });
  });
});
