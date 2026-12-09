import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type CommandTree,
  findDisabledCommand,
  findDisabledOption,
  getPositionalArgs,
} from './find-disabled-command.js';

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

  it('with the help asked along with --version, should return the command as cliparse prints the help first', () => {
    const expected = { path: ['tags'], featureFlag: 'tags' };
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', '--help', '-V'], NOTHING_ENABLED), expected);
    assert.deepEqual(findDisabledCommand(COMMANDS, ['help', 'tags', '--version'], NOTHING_ENABLED), expected);
  });

  it('with --version set to false, should return the command', () => {
    const expected = { path: ['tags'], featureFlag: 'tags' };
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', '--no-version'], NOTHING_ENABLED), expected);
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', '--version=false'], NOTHING_ENABLED), expected);
    assert.deepEqual(findDisabledCommand(COMMANDS, ['tags', '-V', 'false'], NOTHING_ENABLED), expected);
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

describe('findDisabledOption', () => {
  it('with an option behind a disabled flag, should return the command, the option and the flag', () => {
    const expected = { path: ['members', 'list'], option: 'tag', featureFlag: 'tags' };
    assert.deepEqual(
      findDisabledOption(COMMANDS, ['members', 'list', 'my-org', '--tag', 'x'], NOTHING_ENABLED),
      expected,
    );
    assert.deepEqual(findDisabledOption(COMMANDS, ['members', 'list', '--tag=x', 'my-org'], NOTHING_ENABLED), expected);
    assert.deepEqual(findDisabledOption(COMMANDS, ['members', 'list', 'my-org', '-t', 'x'], NOTHING_ENABLED), expected);
  });

  it('with the flag enabled, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, ['members', 'list', 'my-org', '--tag', 'x'], EVERYTHING_ENABLED), null);
  });

  it('with options that have no flag, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, ['members', 'list', 'my-org', '-F', 'json'], NOTHING_ENABLED), null);
    assert.equal(findDisabledOption(COMMANDS, ['members', 'list', 'my-org', '--unknown'], NOTHING_ENABLED), null);
  });

  it('with the option before the subcommand, should return it as cliparse gives it to the subcommand', () => {
    assert.deepEqual(findDisabledOption(COMMANDS, ['members', '--tag', 'x', 'list'], NOTHING_ENABLED), {
      path: ['members', 'list'],
      option: 'tag',
      featureFlag: 'tags',
    });
  });

  it('with the option on a command that does not have it, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, ['status', '--tag', 'x'], NOTHING_ENABLED), null);
  });

  it('with the help asked, should return null as cliparse prints it without checking the options', () => {
    assert.equal(findDisabledOption(COMMANDS, ['members', 'list', '--tag', 'x', '--help'], NOTHING_ENABLED), null);
    assert.equal(findDisabledOption(COMMANDS, ['help', 'members', 'list', '--tag', 'x'], NOTHING_ENABLED), null);
  });

  it('with the help set to false, should return the option', () => {
    const expected = { path: ['members', 'list'], option: 'tag', featureFlag: 'tags' };
    assert.deepEqual(
      findDisabledOption(COMMANDS, ['members', 'list', '--tag', 'x', '--no-help'], NOTHING_ENABLED),
      expected,
    );
    assert.deepEqual(
      findDisabledOption(COMMANDS, ['members', 'list', '--tag', 'x', '--help=false'], NOTHING_ENABLED),
      expected,
    );
  });

  it('with --version, should return null as the CLI prints its version first', () => {
    assert.equal(findDisabledOption(COMMANDS, ['members', 'list', '--tag', 'x', '-V'], NOTHING_ENABLED), null);
  });

  it('with a command behind a disabled flag, should return null and leave it to findDisabledCommand', () => {
    assert.equal(findDisabledOption(COMMANDS, ['tags', 'list', '--tag', 'x'], NOTHING_ENABLED), null);
  });

  it('with no command, should return null', () => {
    assert.equal(findDisabledOption(COMMANDS, ['--tag', 'x'], NOTHING_ENABLED), null);
  });
});

// Expected values checked against minimist 1.2.8, which cliparse calls with the flag names as booleans
function split(args: string[]) {
  const { words, optionNames } = getPositionalArgs(args, FLAG_NAMES);
  return { words, optionNames };
}

describe('getPositionalArgs', () => {
  it('with long options, should take the next argument as the value unless the option is a flag', () => {
    assert.deepEqual(split(['--app', 'tags', 'status', '--yes', 'x']), {
      words: ['status', 'x'],
      optionNames: ['app', 'yes'],
    });
  });

  it('with an unknown long option, should take the next argument as its value, as minimist does', () => {
    assert.deepEqual(split(['addon', 'list', '--tag', 'x']), {
      words: ['addon', 'list'],
      optionNames: ['tag'],
    });
  });

  it('with a flag followed by true or false, should take it as the value', () => {
    assert.deepEqual(split(['--color', 'false', 'status']), {
      words: ['status'],
      optionNames: ['color'],
    });
  });

  it('with an option followed by another option, should not take it as the value', () => {
    assert.deepEqual(split(['--app', '--yes', 'status']), {
      words: ['status'],
      optionNames: ['app', 'yes'],
    });
  });

  it('with --name=value and --no-name, should not take the next argument', () => {
    assert.deepEqual(split(['--app=tags', 'status', '--no-color', 'x']), {
      words: ['status', 'x'],
      optionNames: ['app', 'color'],
    });
  });

  it('with grouped short options, should let only the last one take the next argument', () => {
    assert.deepEqual(split(['-yv', 'status', '-ya', 'tags', 'list']), {
      words: ['status', 'list'],
      optionNames: ['y', 'v', 'y', 'a'],
    });
  });

  it('with a short option followed by a number or =value, should take it as the value', () => {
    assert.deepEqual(split(['-n5', 'scale', '-a=tags', 'status']), {
      words: ['scale', 'status'],
      optionNames: ['n', 'a'],
    });
  });

  it('with --, should take every following argument as positional', () => {
    assert.deepEqual(split(['--app', 'x', '--', '--yes', 'tags']), {
      words: ['--yes', 'tags'],
      optionNames: ['app'],
    });
  });

  it('with flags, should keep the last value given to each of them', () => {
    const args = ['--help', '--no-version', '--yes=false', '--color', 'true', '-vV', '-y', 'false', '--app', 'x', '-y'];
    assert.deepEqual(
      getPositionalArgs(args, FLAG_NAMES).flagValues,
      new Map<string, boolean | string>([
        ['help', true],
        ['version', false],
        ['yes', false],
        ['color', true],
        ['v', true],
        ['V', true],
        ['y', true],
      ]),
    );
  });
});
