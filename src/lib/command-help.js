import { EXPERIMENTAL_FEATURES } from '../config/features.js';
import { getCommandInfo } from './get-command-info.js';
import { getDefault, getEnumValues, isBoolean, isRequired, unwrapSchema } from './zod-utils.js';

/**
 * @typedef {import('./command-help.types.d.ts').CommandHelp} CommandHelp
 * @typedef {import('./command-help.types.d.ts').CommandNode} CommandNode
 * @typedef {import('./command-help.types.d.ts').ValueHelp} ValueHelp
 * @typedef {import('./define-argument.types.d.ts').ArgumentDefinition} ArgumentDefinition
 * @typedef {import('./define-command.types.d.ts').CommandDefinition} CommandDefinition
 * @typedef {import('./define-option.types.d.ts').OptionDefinition} OptionDefinition
 * @typedef {import('./zod-utils.js').ZodSchemaLike} ZodSchemaLike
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
  const optionDefinitions = Object.values(definition.options ?? {});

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
    arguments: (definition.args ?? []).map((arg) => ({
      name: arg.placeholder,
      ...getValueHelp(arg),
    })),
    options: (info.options ?? []).map(({ name, aliases }) => {
      const option = /** @type {OptionDefinition} */ (optionDefinitions.find((option) => option.name === name));
      return {
        name,
        flags: aliases,
        placeholder: isBoolean(option.schema) ? null : (option.placeholder ?? name),
        ...getValueHelp(option),
        multiple: acceptsMultipleValues(option.schema),
        deprecated: option.deprecated === true ? 'deprecated' : option.deprecated || null,
      };
    }),
  };
}

/**
 * @param {ArgumentDefinition | OptionDefinition} definition
 * @returns {ValueHelp}
 */
function getValueHelp({ description, schema }) {
  const isNumber = unwrapSchema(schema)._def?.type === 'number';
  return {
    description,
    type: isBoolean(schema) ? 'boolean' : isNumber ? 'number' : 'string',
    required: isRequired(schema),
    default: getDefault(schema) ?? null,
    values: getAcceptedValues(schema),
  };
}

/**
 * Get the closed list of values of a schema, including when the value is transformed before it is checked
 * (`z.string().transform(…).pipe(z.enum(…))`).
 * @param {ZodSchemaLike} schema
 * @returns {Array<string> | null}
 */
function getAcceptedValues(schema) {
  const values = getEnumValues(schema);
  if (values != null) {
    return values;
  }
  for (const inner of [schema._def?.out, schema._def?.in, schema._def?.innerType]) {
    const innerValues = inner != null ? getAcceptedValues(inner) : null;
    if (innerValues != null) {
      return innerValues;
    }
  }
  return null;
}

/**
 * An option that can be repeated accepts a string or an array of strings.
 * @param {ZodSchemaLike} schema
 * @returns {boolean}
 */
function acceptsMultipleValues(schema) {
  const members = unwrapSchema(schema)._def?.options ?? [];
  return members.some((member) => member._def?.type === 'array');
}

/**
 * A command behind a feature flag has the status of this feature, and so do its subcommands.
 * @param {Array<CommandDefinition>} definitions - From the root to the command
 * @returns {'beta' | 'stable'}
 */
function getStatus(definitions) {
  const featureFlag = definitions.findLast((definition) => definition.featureFlag != null)?.featureFlag;
  return featureFlag != null ? (EXPERIMENTAL_FEATURES[featureFlag]?.status ?? 'stable') : 'stable';
}
