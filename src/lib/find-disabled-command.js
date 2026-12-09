/**
 * @typedef {{ name: string, aliases?: string[], featureFlag?: string }} FlaggableOption What the lookup needs of an option definition
 * @typedef {{ description: string, featureFlag?: string, options?: Record<string, FlaggableOption> }} FlaggableCommand What the lookup needs of a command definition
 * @typedef {FlaggableCommand | [FlaggableCommand, CommandTree]} CommandEntry
 * @typedef {{ [name: string]: CommandEntry }} CommandTree
 * @typedef {object} LookupContext
 * @property {(featureFlag: string) => boolean} isFeatureEnabled
 * @property {string[]} flagNames Names and aliases of the options that take no value, as cliparse gives them to minimist
 */

/**
 * Find the command behind a disabled feature flag that the arguments of the CLI call.
 *
 * The CLI drops such a command from its tree, so cliparse handles it as an unknown one: it prints the help of the
 * closest known command, without any error. This lookup lets the CLI tell which flag to enable instead.
 *
 * It reads the arguments as cliparse does: the positional arguments are the ones minimist leaves once it has taken
 * the options and their values (see `getPositionalArgs()`), and the command is found by following their names from
 * the root, up to the first one that is not a subcommand.
 * @param {CommandTree} commands - The command tree (`globalCommands`)
 * @param {string[]} args - Arguments of the CLI, without the executable and the script
 * @param {LookupContext} context
 * @returns {{ path: string[], featureFlag: string } | null} The path of the command, and the flag that hides it
 */
export function findDisabledCommand(commands, args, { isFeatureEnabled, flagNames }) {
  const call = readCall(args, flagNames);
  if (call == null) {
    return null;
  }

  // `clever help <command>` prints the help of the command, so it calls it as much as `clever <command> --help`
  const words = call.words[0] === 'help' ? call.words.slice(1) : call.words;
  const { path, disabledFeatureFlag } = findCalledCommand(commands, words, isFeatureEnabled);

  return disabledFeatureFlag != null ? { path, featureFlag: disabledFeatureFlag } : null;
}

/**
 * Find an option behind a disabled feature flag that the arguments of the CLI pass to the command they call.
 *
 * The CLI drops such an option from the command, so cliparse rejects it as an unknown one. This lookup lets the CLI
 * tell which flag to enable instead. It finds the command as `findDisabledCommand()` does, and returns nothing when
 * the command itself is behind a disabled flag, or when the arguments ask for the help, which cliparse prints
 * without checking the options.
 * @param {CommandTree} commands - The command tree (`globalCommands`)
 * @param {string[]} args - Arguments of the CLI, without the executable and the script
 * @param {LookupContext} context
 * @returns {{ path: string[], option: string, featureFlag: string } | null} The path of the command, the name of
 * the option, and the flag that hides it
 */
export function findDisabledOption(commands, args, { isFeatureEnabled, flagNames }) {
  const call = readCall(args, flagNames);
  if (call == null || call.asksHelp) {
    return null;
  }

  const { path, definition, disabledFeatureFlag } = findCalledCommand(commands, call.words, isFeatureEnabled);
  if (definition?.options == null || disabledFeatureFlag != null) {
    return null;
  }

  const options = Object.values(definition.options);
  const getNames = (/** @type {FlaggableOption} */ option) => [option.name, ...(option.aliases ?? [])];
  const isDisabled = (/** @type {FlaggableOption} */ option) =>
    option.featureFlag != null && !isFeatureEnabled(option.featureFlag);
  // A name that an enabled option of the command also has is a known option for cliparse
  const enabledNames = options.filter((option) => !isDisabled(option)).flatMap(getNames);

  for (const option of options.filter(isDisabled)) {
    const passed = getNames(option).some((name) => call.optionNames.includes(name) && !enabledNames.includes(name));
    if (passed && option.featureFlag != null) {
      return { path, option: option.name, featureFlag: option.featureFlag };
    }
  }

  return null;
}

/**
 * Read the arguments of the CLI, or return `null` when cliparse does something else than calling a command with them.
 *
 * cliparse checks, in this order: the `--help` flag, the `help` command, then the `--version` flag. A flag counts
 * only when its value is `true`: `--no-version` or `--version=false` don't print the version.
 * @param {string[]} args
 * @param {string[]} flagNames
 * @returns {{ words: string[], optionNames: string[], asksHelp: boolean } | null}
 */
function readCall(args, flagNames) {
  // Shell completion passes the words being typed as option values: nothing is called yet
  if (args.some((arg) => arg.startsWith('--autocomplete-'))) {
    return null;
  }
  const { words, optionNames, flagValues } = getPositionalArgs(args, flagNames);
  const asksHelp = isFlagOn(flagValues, ['help', '?']) || words[0] === 'help';
  // Unless the help is asked, cliparse prints the version before it looks at the command
  if (!asksHelp && isFlagOn(flagValues, ['version', 'V'])) {
    return null;
  }
  return { words, optionNames, asksHelp };
}

/**
 * Tell whether cliparse sees a flag as on: it drops the flags whose value is falsy, then reads the value of the
 * first name left, which must be `true`
 * @param {Map<string, boolean|string>} flagValues
 * @param {string[]} names - The name and aliases of the flag
 * @returns {boolean}
 */
function isFlagOn(flagValues, names) {
  const value = names.map((name) => flagValues.get(name)).find((value) => value);
  return value === true;
}

/**
 * Follow the names of the positional arguments from the root of the command tree, up to the first one that is not
 * a subcommand, or to a command behind a disabled feature flag
 * @param {CommandTree} commands
 * @param {string[]} words
 * @param {(featureFlag: string) => boolean} isFeatureEnabled
 * @returns {{ path: string[], definition: FlaggableCommand|null, disabledFeatureFlag: string|null }}
 */
function findCalledCommand(commands, words, isFeatureEnabled) {
  /** @type {CommandTree|undefined} */
  let subcommands = commands;
  /** @type {FlaggableCommand|null} */
  let definition = null;
  const path = [];
  for (const word of words) {
    if (subcommands == null || !Object.hasOwn(subcommands, word)) {
      break;
    }
    /** @type {CommandEntry} */
    const entry = subcommands[word];
    definition = Array.isArray(entry) ? entry[0] : entry;
    path.push(word);
    if (definition.featureFlag != null && !isFeatureEnabled(definition.featureFlag)) {
      return { path, definition, disabledFeatureFlag: definition.featureFlag };
    }
    subcommands = Array.isArray(entry) ? entry[1] : undefined;
  }
  return { path, definition, disabledFeatureFlag: null };
}

/**
 * Split the arguments of the CLI as minimist does when cliparse calls it, with `flagNames` as its booleans:
 * an option takes the next argument as its value unless it is a boolean, it has an `=value`, or the next argument
 * looks like an option. Everything after `--` is positional.
 * @param {string[]} args
 * @param {string[]} flagNames
 * @returns {{ words: string[], optionNames: string[], flagValues: Map<string, boolean|string> }} The positional
 * arguments, the names of the options, and the last value given to each flag
 */
export function getPositionalArgs(args, flagNames) {
  const separatorIndex = args.indexOf('--');
  const optionArgs = separatorIndex === -1 ? args : args.slice(0, separatorIndex);
  const afterSeparator = separatorIndex === -1 ? [] : args.slice(separatorIndex + 1);

  /** @type {string[]} */
  const words = [];
  /** @type {string[]} */
  const optionNames = [];
  /** @type {Map<string, boolean|string>} */
  const flagValues = new Map();

  /**
   * @param {string} name
   * @param {boolean|string} value
   */
  function addOption(name, value) {
    optionNames.push(name);
    if (flagNames.includes(name)) {
      flagValues.set(name, value);
    }
  }

  /**
   * @param {string} name
   * @param {string|undefined} next
   * @returns {boolean} Whether minimist takes `next` as the value of the option `name`
   */
  function takesNext(name, next) {
    if (next == null) {
      return false;
    }
    const looksLikeOption = /^(-|--)[^-]/.test(next);
    return (!looksLikeOption && !flagNames.includes(name)) || /^(true|false)$/.test(next);
  }

  for (let i = 0; i < optionArgs.length; i++) {
    const arg = optionArgs[i];
    const next = optionArgs[i + 1];

    if (/^--.+=/.test(arg)) {
      addOption(arg.slice(2, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1) !== 'false');
    } else if (/^--no-.+/.test(arg)) {
      addOption(arg.slice('--no-'.length), false);
    } else if (/^--.+/.test(arg)) {
      const name = arg.slice(2);
      // A flag only takes `true` or `false` as its value, and only the value of a flag is kept
      addOption(name, takesNext(name, next) ? next === 'true' : true);
      if (takesNext(name, next)) {
        i++;
      }
    } else if (/^-[^-]+/.test(arg)) {
      // Short options can be grouped (`-abc`): only the last one can take the next argument as its value,
      // and a letter followed by `=`, a number or a symbol takes the rest of the group as its value
      const letters = arg.slice(1, -1).split('');
      let restIsValue = false;
      for (const [j, letter] of letters.entries()) {
        const rest = arg.slice(j + 2);
        if (rest === '-') {
          addOption(letter, rest);
          continue;
        }
        const isLetter = /[A-Za-z]/.test(letter);
        const restIsNumber = /-?\d+(\.\d*)?(e-?\d+)?$/.test(rest);
        if ((isLetter && (rest[0] === '=' || restIsNumber)) || /\W/.test(letters[j + 1] ?? '')) {
          addOption(letter, isLetter && rest[0] === '=' ? rest.slice(1) : rest);
          restIsValue = true;
          break;
        }
        addOption(letter, true);
      }
      const lastLetter = arg.slice(-1);
      if (!restIsValue && lastLetter !== '-') {
        const takesValue = next !== '' && takesNext(lastLetter, next);
        addOption(lastLetter, takesValue ? next === 'true' : true);
        if (takesValue) {
          i++;
        }
      }
    } else {
      words.push(arg);
    }
  }

  return { words: [...words, ...afterSeparator], optionNames, flagValues };
}
