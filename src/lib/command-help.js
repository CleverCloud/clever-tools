import { EXPERIMENTAL_FEATURES } from '../config/features.js';
import { getCommandInfo } from './get-command-info.js';

/**
 * @typedef {import('./command-help.types.d.ts').CommandHelp} CommandHelp
 * @typedef {import('./command-help.types.d.ts').CommandNode} CommandNode
 * @typedef {import('./command-help.types.d.ts').ValueHelp} ValueHelp
 * @typedef {import('./get-command-info.types.d.ts').ValueInfo} ValueInfo
 */

/**
 * Check if the JSON format is asked for the help. Any other format prints the help for humans:
 * the help of a command can be asked with any option, and `--format` has other values in some commands.
 * @param {Array<string>} args
 * @returns {boolean}
 */
export function isJsonHelp(args) {
  // Everything after -- is an argument
  const end = args.indexOf('--');
  const options = end === -1 ? args : args.slice(0, end);
  return options.some((arg, index) => {
    const isFormatOption = arg === '--format' || arg === '-F';
    return arg === '--format=json' || arg === '-F=json' || (isFormatOption && options[index + 1] === 'json');
  });
}

/**
 * Get the help of a command as data. Like the help for humans, it only lists the direct subcommands.
 * @param {Array<CommandNode>} context - Commands from the root (`clever`) to the one to describe
 * @returns {CommandHelp}
 */
export function getCommandHelp(context) {
  const definitions = context.map((node) => node._definition);
  const { commands } = context[context.length - 1];
  const definition = definitions[definitions.length - 1];
  const path = context.slice(1).map((node) => node.name);
  const info = getCommandInfo(path, definition);

  return {
    command: ['clever', ...path].join(' '),
    description: definition.description,
    status: getStatus(definitions),
    usage: info.usage,
    // A group without handler only holds subcommands. `curl` and `help` have none either, but the CLI runs them itself.
    runnable: definition.handler != null || commands.length === 0,
    examples: (definition.examples ?? []).filter((line) => line !== ''),
    commands: commands.map((node) => ({
      name: node.name,
      description: node._definition.description,
      status: getStatus([...definitions, node._definition]),
      hasCommands: node.commands.length > 0,
    })),
    arguments: (info.args ?? []).map((arg) => ({
      name: arg.name,
      ...getValueHelp(arg),
    })),
    options: (info.options ?? []).map((option) => ({
      name: option.name,
      status: getStatus([...definitions, { featureFlag: option.experimental }]),
      flags: option.aliases,
      placeholder: option.placeholder,
      ...getValueHelp(option),
      multiple: option.multiple,
      deprecated: option.deprecated === true ? 'deprecated' : option.deprecated,
    })),
  };
}

/**
 * @param {ValueInfo} info
 * @returns {ValueHelp}
 */
function getValueHelp({ description, type, required, default: defaultValue, enumValues }) {
  return { description, type, required, default: defaultValue, values: enumValues };
}

/**
 * A command or an option behind a feature flag has the status of this feature, and so does what a command holds.
 * @param {Array<{ featureFlag?: string | null }>} definitions - From the root to the command or the option
 * @returns {'beta' | 'stable'}
 */
function getStatus(definitions) {
  const featureFlag = definitions.findLast((definition) => definition.featureFlag != null)?.featureFlag;
  return featureFlag != null ? (EXPERIMENTAL_FEATURES[featureFlag]?.status ?? 'stable') : 'stable';
}
