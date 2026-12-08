/**
 * @typedef {{ description: string, featureFlag?: string }} FlaggableCommand What the lookup needs of a command definition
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
  // Shell completion passes the words being typed as option values: nothing is called yet
  if (args.some((arg) => arg.startsWith('--autocomplete-'))) {
    return null;
  }

  const { words, optionNames } = getPositionalArgs(args, flagNames);
  // cliparse prints the version before it looks at the command
  if (optionNames.includes('version') || optionNames.includes('V')) {
    return null;
  }
  // `clever help <command>` prints the help of the command, so it calls it as much as `clever <command> --help`
  if (words[0] === 'help') {
    words.shift();
  }

  /** @type {CommandTree|undefined} */
  let subcommands = commands;
  const path = [];
  for (const word of words) {
    if (subcommands == null || !Object.hasOwn(subcommands, word)) {
      return null;
    }
    /** @type {CommandEntry} */
    const entry = subcommands[word];
    const definition = Array.isArray(entry) ? entry[0] : entry;
    /** @type {CommandTree|undefined} */
    const children = Array.isArray(entry) ? entry[1] : undefined;
    path.push(word);
    if (definition.featureFlag != null && !isFeatureEnabled(definition.featureFlag)) {
      return { path, featureFlag: definition.featureFlag };
    }
    subcommands = children;
  }

  return null;
}

/**
 * Split the arguments of the CLI as minimist does when cliparse calls it, with `flagNames` as its booleans:
 * an option takes the next argument as its value unless it is a boolean, it has an `=value`, or the next argument
 * looks like an option. Everything after `--` is positional.
 * @param {string[]} args
 * @param {string[]} flagNames
 * @returns {{ words: string[], optionNames: string[] }} The positional arguments, and the names of the options
 */
export function getPositionalArgs(args, flagNames) {
  const separatorIndex = args.indexOf('--');
  const optionArgs = separatorIndex === -1 ? args : args.slice(0, separatorIndex);
  const afterSeparator = separatorIndex === -1 ? [] : args.slice(separatorIndex + 1);

  /** @type {string[]} */
  const words = [];
  /** @type {string[]} */
  const optionNames = [];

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
      optionNames.push(arg.slice(2, arg.indexOf('=')));
    } else if (/^--no-.+/.test(arg)) {
      optionNames.push(arg.slice('--no-'.length));
    } else if (/^--.+/.test(arg)) {
      const name = arg.slice(2);
      optionNames.push(name);
      if (takesNext(name, next)) {
        i++;
      }
    } else if (/^-[^-]+/.test(arg)) {
      // Short options can be grouped (`-abc`): only the last one can take the next argument as its value,
      // and a letter followed by `=`, a number or a symbol takes the rest of the group as its value
      const letters = arg.slice(1, -1).split('');
      let restIsValue = false;
      for (const [j, letter] of letters.entries()) {
        optionNames.push(letter);
        const rest = arg.slice(j + 2);
        if (rest === '-') {
          continue;
        }
        const isLetter = /[A-Za-z]/.test(letter);
        const restIsNumber = /-?\d+(\.\d*)?(e-?\d+)?$/.test(rest);
        if ((isLetter && (rest[0] === '=' || restIsNumber)) || /\W/.test(letters[j + 1] ?? '')) {
          restIsValue = true;
          break;
        }
      }
      const lastLetter = arg.slice(-1);
      if (!restIsValue && lastLetter !== '-') {
        optionNames.push(lastLetter);
        if (next !== '' && takesNext(lastLetter, next)) {
          i++;
        }
      }
    } else {
      words.push(arg);
    }
  }

  return { words: [...words, ...afterSeparator], optionNames };
}
