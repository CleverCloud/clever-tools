/**
 * @typedef {{ name: string, aliases?: string[], featureFlag?: string }} FlaggableOption What the lookup needs of an option definition
 * @typedef {{ description: string, featureFlag?: string, options?: Record<string, FlaggableOption> }} FlaggableCommand What the lookup needs of a command definition
 * @typedef {FlaggableCommand | [FlaggableCommand, CommandTree]} CommandEntry
 * @typedef {{ [name: string]: CommandEntry }} CommandTree
 * @typedef {object} LookupContext
 * @property {(featureFlag: string) => boolean} isFeatureEnabled
 * @property {(featureFlag: string) => boolean} canEnableFeature Whether `clever features enable` knows the flag
 */

/**
 * Find the command behind a disabled feature flag that the positional arguments call.
 *
 * The CLI drops such a command from its tree, so cliparse handles it as an unknown one: it prints the help of the
 * closest known command, without any error. This lookup lets the CLI tell which flag to enable instead. A command
 * whose flag cannot be enabled keeps the behaviour of an unknown one.
 * @param {CommandTree} commands - The command tree (`globalCommands`)
 * @param {string[]} words - Positional arguments, as parsed by cliparse
 * @param {LookupContext} context
 * @returns {{ path: string[], featureFlag: string } | null} The path of the command, and the flag that hides it
 */
export function findDisabledCommand(commands, words, { isFeatureEnabled, canEnableFeature }) {
  const { path, disabledFeatureFlag } = findCalledCommand(commands, words, isFeatureEnabled);
  return disabledFeatureFlag != null && canEnableFeature(disabledFeatureFlag)
    ? { path, featureFlag: disabledFeatureFlag }
    : null;
}

/**
 * Find an option behind a disabled feature flag that is passed to the command the positional arguments call.
 *
 * The CLI drops such an option from the command, so cliparse rejects it as an unknown one. This lookup lets the CLI
 * tell which flag to enable instead. It returns nothing when the command itself is behind a disabled flag: that is
 * for `findDisabledCommand()`.
 * @param {CommandTree} commands - The command tree (`globalCommands`)
 * @param {string[]} words - Positional arguments, as parsed by cliparse
 * @param {string[]} optionNames - Names of the options passed, without dashes, as parsed by cliparse
 * @param {LookupContext} context
 * @returns {{ path: string[], option: string, featureFlag: string } | null} The path of the command, the name of
 * the option, and the flag that hides it
 */
export function findDisabledOption(commands, words, optionNames, { isFeatureEnabled, canEnableFeature }) {
  const { path, definition, disabledFeatureFlag } = findCalledCommand(commands, words, isFeatureEnabled);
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
    const passed = getNames(option).some((name) => optionNames.includes(name) && !enabledNames.includes(name));
    if (passed && option.featureFlag != null && canEnableFeature(option.featureFlag)) {
      return { path, option: option.name, featureFlag: option.featureFlag };
    }
  }

  return null;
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
