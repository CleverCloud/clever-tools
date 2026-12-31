import cliparseOriginal from 'cliparse';
import cliparseArgumentModule from 'cliparse/src/argument.js';
import cliparseAutocompleteScriptModule from 'cliparse/src/autocompleteScript.js';
import cliparseCliModule from 'cliparse/src/cli.js';
import cliparseCommandModule from 'cliparse/src/command.js';
import semver from 'semver';
import pkg from '../../package.json' with { type: 'json' };
import { Logger } from '../logger.js';
import { AI_AGENT } from './ai-agent.js';
import { getCommandHelp, isJsonHelp } from './command-help.js';
import { formatDeprecated, getCommandInfo } from './get-command-info.js';
import { styleText } from './style-text.js';

// Shown to AI agents in the root help: facts about the CLI, not instructions, which agents may take for a prompt injection
const AI_AGENT_HELP = [
  'A --format option described as "Output format" accepts json',
  'logs and accesslogs stream until they are stopped: --until now ends them, and --format json needs such a limit',
  'Questions are never asked: a command that needs an answer fails, --yes confirms once the user has agreed',
  'Agent skill: https://github.com/CleverCloud/clever-tools/tree/master/skills/clever-tools',
  'Documentation: https://www.clever.cloud/developers/llms.txt',
];

// Patch cliparse.command so we can catch errors
const cliparseCommand = cliparseOriginal.command;
cliparseOriginal.command = function (name, options, commandFunction) {
  if (commandFunction == null) {
    return cliparseCommand(name, options);
  }

  const command = cliparseCommand(name, options, (params) => {
    const args = params.args ?? [];
    // Map options from cliparse format (using option.name as key, e.g. 'index-prefix')
    // to the original keys from the command definition (e.g. 'indexPrefix')
    const mappedOptions = mapOptionsToDefinitionKeys(params.options, command._definition);
    const promise = commandFunction(mappedOptions, ...args);
    promise.catch((error) => {
      Logger.error(error);
      const semverIsOk = semver.satisfies(process.version, pkg.engines.node);
      if (!semverIsOk) {
        Logger.warn(
          `You are using node ${process.version}, some of our commands require node ${pkg.engines.node}. The error may be caused by this.`,
        );
      }
      process.exit(1);
    });
  });
  return command;
};

// Patch cliparse.argument.parseList to drop the parse results that succeeded
// from its error payload. When several positional args are given and only one
// fails its parser, parseList returns the *whole* result list (successes
// included) as the error. Downstream, displayErrors prints the valid siblings
// as `<arg-name>: undefined` (they carry an `.argument` but no `.error`).
// We keep only the entries that actually failed, fixing the issue at its root.
// The success path is untouched (we only rewrite the error array), and
// missing-value errors carry an `.error` ("missing value") so they are kept.
const originalParseList = cliparseArgumentModule.parseList;
cliparseArgumentModule.parseList = function (args, providedArguments) {
  const result = originalParseList(args, providedArguments);
  if (Array.isArray(result.error)) {
    return cliparseOriginal.parsers.error(result.error.filter((entry) => entry.error != null));
  }
  return result;
};

// Patch the generated zsh completion script so the first Tab of a session gives suggestions.
// On this first Tab, zsh runs the whole script, which only defines and registers the completion function: call it too.
// The condition skips the call when the script is sourced, outside of a completion.
const originalBashScript = cliparseAutocompleteScriptModule.bashScript;
cliparseAutocompleteScriptModule.bashScript = function (exec, zshCompat) {
  const script = originalBashScript(exec, zshCompat);
  if (!zshCompat) {
    return script;
  }
  const functionName = script.match(/-F (\S+)/)[1];
  return `${script}
if [ "$funcstack[1]" = "${functionName}" ]; then
  _bash_complete -o nospace -F ${functionName}
fi`;
};

// Once it has parsed the arguments, cliparse.parse calls displayUsage to print the help, and execute to run a command
// (which calls displayUsage again on a usage error). --version and the shell completion use neither of them.
// Patch both to:
// - fail with the feature to enable when the call needs a disabled one
// - print the help as JSON when it is asked with `--format json`, but never after a usage error. cliparse ignores the
//   other options when it displays the help, so we look for this one ourselves
let isRunningCommand = false;
const originalDisplayUsage = cliparseCliModule.displayUsage;
cliparseCliModule.displayUsage = function (cliApp, args) {
  // The help is printed without checking the options
  if (failOnDisabledFeature(cliApp, args, [])) {
    return;
  }
  if (!isRunningCommand && isJsonHelp(process.argv.slice(2))) {
    printJsonHelp(cliApp, args);
  } else {
    originalDisplayUsage(cliApp, args);
  }
};
const originalExecute = cliparseCliModule.execute;
cliparseCliModule.execute = function (cliApp, args, options) {
  isRunningCommand = true;
  if (!failOnDisabledFeature(cliApp, args, Object.keys(options))) {
    originalExecute(cliApp, args, options);
  }
};

/**
 * @param {{ _getDisabledFeatureError?: (args: string[], optionNames: string[]) => string|null }} cliApp
 * @param {string[]} args
 * @param {string[]} optionNames
 * @returns {boolean} Whether the call needs a disabled feature
 */
function failOnDisabledFeature(cliApp, args, optionNames) {
  const errorMessage = cliApp._getDisabledFeatureError?.(args, optionNames);
  if (errorMessage == null) {
    return false;
  }
  Logger.error(errorMessage);
  process.exitCode = 1;
  return true;
}

/**
 * Print the help of a command as JSON, or an error when there is no such command: the help for humans falls back to
 * the closest parent, but a program would take it for the help of the command it asked.
 * @param {import('./command-help.types.d.ts').CommandNode} cliApp - The root command
 * @param {Array<string>} words - Names of the command and its parents, then its arguments if any
 */
function printJsonHelp(cliApp, words) {
  const context = [cliApp];
  for (const word of words) {
    const subcommand = context.at(-1).commands.find((command) => command.name === word);
    if (subcommand == null) {
      break;
    }
    context.push(subcommand);
  }

  const { args, commands } = context.at(-1);
  const isUnknownCommand = words.length >= context.length && args.length === 0 && commands.length > 0;
  if (isUnknownCommand) {
    Logger.error(`Unknown command: ${['clever', ...words.slice(0, context.length)].join(' ')}`);
    process.exitCode = 1;
    return;
  }

  Logger.printJson(getCommandHelp(context));
}

/**
 * Map options from cliparse format (using option.name) to the original definition keys.
 * For example, { theOptionName: defineOption({ name: 'the-option-name', ... }) },
 * cliparse will return { 'the-option-name': value }, and we need to convert it to { theOptionName: value }.
 * @param {Record<string, unknown>} options - Options object from cliparse with option.name as keys
 * @param {CommandDefinition} definition - Command definition
 * @returns {Record<string, unknown>} Options object with original definition keys
 */
function mapOptionsToDefinitionKeys(options, definition) {
  if (!definition?.options) {
    return options;
  }

  // Build a reverse map: option.name -> definition key
  const nameToKey = new Map();
  for (const [key, optionDef] of Object.entries(definition.options)) {
    nameToKey.set(optionDef.name, key);
  }

  // Map options to use definition keys
  const mappedOptions = {};
  for (const [name, value] of Object.entries(options)) {
    const key = nameToKey.get(name) ?? name;
    mappedOptions[key] = value;
  }

  return mappedOptions;
}

/**
 * Patched help function for cliparse commands.
 * Called internally by cliparse when --help is used.
 * Generates formatted help output with usage, arguments, options, and subcommands.
 * @param {Array<{name: string, description: string, commands: Array, _definition: CommandDefinition}>} context - Command context stack
 * @returns {string} Formatted help text
 */
cliparseCommandModule.help = function (context) {
  const cmd = context.at(-1);
  const path = context.slice(1).map((c) => c.name);
  const commandInfo = getCommandInfo(path, cmd._definition);

  const allRows = [];

  let argumentsRows;
  if (commandInfo.args) {
    argumentsRows = commandInfo.args.map((arg) => {
      let description = arg.description;
      if (arg.enumValues) {
        description += ` (${arg.enumValues.join(', ')})`;
      }
      if (!arg.required) {
        description += ` ${styleText('dim', '(optional)')}`;
      }
      return [arg.name, description];
    });
    allRows.push(...argumentsRows);
  }

  let optionsRows;
  if (commandInfo.options) {
    optionsRows = commandInfo.options.map((opt) => {
      const placeholder = opt.placeholder ? ` <${opt.placeholder}>` : '';
      const aliasesPadding = opt.aliases[0].length === 2 ? '' : '    ';
      const aliases = aliasesPadding + opt.aliases.join(', ') + placeholder;
      let description = opt.description;
      if (opt.enumValues) {
        description += ` (${opt.enumValues.join(', ')})`;
      }
      if (opt.deprecated) {
        description += ` ${styleText('dim', formatDeprecated(opt.deprecated))}`;
      }
      if (opt.experimental) {
        // shown only once the flag is enabled
        description += ` ${styleText('dim', '(experimental)')}`;
      }
      if (opt.required) {
        description += ` ${styleText('dim', '(required)')}`;
      }
      if (opt.default) {
        description += ` ${styleText('dim', `(default: ${opt.default})`)}`;
      }
      return [aliases, description];
    });
    allRows.push(...optionsRows);
  }

  const availableCommandsRows = cmd.commands.map((cmd) => [cmd.name, cmd.description.split('\n')[0]]);
  allRows.push(...availableCommandsRows);

  const firstColumnWith = Math.max(...allRows.map(([cell]) => cell.length));

  const parts = [cmd._definition.description];

  parts.push(formatSection('USAGE', [commandInfo.usage]));
  if (availableCommandsRows.length > 0) {
    parts.push(formatSectionWithColumns('COMMANDS', availableCommandsRows, firstColumnWith));
  }
  if (argumentsRows) {
    parts.push(formatSectionWithColumns('ARGUMENTS', argumentsRows, firstColumnWith));
  }
  if (optionsRows) {
    parts.push(formatSectionWithColumns('OPTIONS', optionsRows, firstColumnWith));
  }
  if (cmd._definition.examples?.length > 0) {
    parts.push(formatSection('EXAMPLES', cmd._definition.examples));
  }
  const isRootHelp = path.length === 0;
  if (isRootHelp && AI_AGENT != null) {
    parts.push(formatSection('AI AGENTS', AI_AGENT_HELP));
  }

  return parts.join('\n\n');
};

/**
 * @param {string} title
 * @param {Array<string>} lines
 */
function formatSection(title, lines) {
  return [styleText('bold', title), ...lines.map((l) => `  ${l}`)].join('\n');
}

/**
 * @param {string} title
 * @param {string[][]} rows
 * @param {number} firstColumnWidth
 */
function formatSectionWithColumns(title, rows, firstColumnWidth) {
  const lines = rows.map(([firstColumn, otherColumn]) => firstColumn.padEnd(firstColumnWidth + 4, ' ') + otherColumn);
  return formatSection(title, lines);
}

// Wrap parser functions to allow them to simply return values or throw errors
// instead of using cliparse.parsers.success/error
function wrapParser(parser) {
  return (value) => {
    try {
      return cliparseOriginal.parsers.success(parser(value));
    } catch (error) {
      return cliparseOriginal.parsers.error(error.message);
    }
  };
}

// Wrap complete functions to allow returning plain arrays
// instead of cliparse.autocomplete.words(array)
function wrapComplete(complete) {
  return (word) => {
    // Support both functions and static arrays (e.g. complete: ['human', 'json'])
    const result = typeof complete === 'function' ? complete(word) : complete;
    return Promise.resolve(result).then(cliparse.autocomplete.words);
  };
}

// Patch cliparse.option to wrap parser and complete functions
const cliparseOption = cliparseOriginal.option;
cliparseOriginal.option = function (name, options) {
  if (options?.parser != null) {
    options.parser = wrapParser(options.parser);
  }
  if (options?.complete != null) {
    options.complete = wrapComplete(options.complete);
  }
  return cliparseOption(name, options);
};

// Patch cliparse.argument to wrap parser and complete functions
const cliparseArgument = cliparseOriginal.argument;
cliparseOriginal.argument = function (name, options) {
  if (options?.parser != null) {
    options.parser = wrapParser(options.parser);
  }
  if (options?.complete != null) {
    options.complete = wrapComplete(options.complete);
  }
  return cliparseArgument(name, options);
};

export const cliparse = cliparseOriginal;
