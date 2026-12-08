/**
 * @typedef {{ description: string, featureFlag?: string }} FlaggableCommand What the lookup needs of a command definition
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
