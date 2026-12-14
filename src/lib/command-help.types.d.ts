import type { CommandDefinition } from './define-command.types.js';

/** Command built by `cliparse`, with its definition attached by `src/cli.js`. */
export interface CommandNode {
  name: string;
  /** Direct subcommands, without those behind a disabled feature flag */
  commands: Array<CommandNode>;
  _definition: CommandDefinition;
}

/** Help of a command, as printed by `--help --format json`. */
export interface CommandHelp {
  /** Full command, e.g. `clever env set` */
  command: string;
  description: string;
  status: 'beta' | 'stable';
  usage: string;
  /** `false` for a group that only holds subcommands */
  runnable: boolean;
  /** Lines to show as is, comments included */
  examples: Array<string>;
  /** Direct subcommands */
  commands: Array<{
    name: string;
    description: string;
    status: 'beta' | 'stable';
    /** `true` if it has subcommands, listed in its own help */
    hasCommands: boolean;
  }>;
  /** Positional arguments, in order */
  arguments: Array<{ name: string } & ValueHelp>;
  /** Required options first, then in alphabetical order */
  options: Array<
    {
      name: string;
      /** `beta` for an option of a beta command, or behind its own feature flag */
      status: 'beta' | 'stable';
      /** Names of the option, with dashes, e.g. `['-F', '--format']` */
      flags: Array<string>;
      /** Hint on the value to pass, e.g. `owner/repo`, or `null` for a flag */
      placeholder: string | null;
      /** `true` if the option can be repeated to pass several values */
      multiple: boolean;
      /** Why the option is deprecated, or `null` if it is not */
      deprecated: string | null;
    } & ValueHelp
  >;
}

/** What an argument and an option have in common. */
export interface ValueHelp {
  description: string;
  /** Type of the value to pass. A `boolean` option is a flag, without any value. */
  type: 'boolean' | 'number' | 'string';
  required: boolean;
  default: unknown;
  /** Accepted values, or `null` if the definition has no such list: the description may tell what is accepted */
  values: Array<string> | null;
}
