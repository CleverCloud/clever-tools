import dedent from 'dedent';
import { getCommandInfo } from '../../src/lib/get-command-info.js';
import { escapeTableCell, formatCodeList, getNodesBetweenH2, stringifyMarkdown } from './markdown.js';

// Headings of the generated sections, every other H3 under a command is custom and kept as is
const ARGUMENTS_HEADING = '### 📥 Arguments';
const OPTIONS_HEADING = '### ⚙️ Options';

/**
 * @typedef {import('../../src/lib/define-option.types.js').OptionDefinition} OptionDefinition
 * @typedef {import('../../src/lib/define-command.types.js').CommandDefinition} CommandDefinition
 * @typedef {import('mdast').Root} MdastRoot
 * @typedef {import('mdast').RootContent} MdastRootContent
 * @typedef {{ path: string[], definition: CommandDefinition, parentStatus: ExperimentalStatus }} SubCommandEntry
 * @typedef {{ featureFlags: string[], isExperimental: boolean }} ExperimentalStatus Feature flags that hide the parents of a command, and whether one of them is experimental, with or without a flag
 */

/**
 * Returns the relative path for a root command's doc file.
 * @param {string} rootName
 * @returns {string}
 */
export function getDocRelativePath(rootName) {
  return `./${rootName}/${rootName}.docs.md`;
}

/**
 * Generates the main README with the list of commands.
 * @param {Array<[string, unknown]>} commands
 * @param {{ colorOption: OptionDefinition, verboseOption: OptionDefinition, updateNotifierOption: OptionDefinition }} globalOptions
 * @param {(rootName: string) => string} getDocRelativePath
 * @returns {string}
 */
export function getReadmeMarkdown(commands, globalOptions, getDocRelativePath) {
  const { colorOption, verboseOption, updateNotifierOption } = globalOptions;

  const commandRows = commands.map(([rootName, command]) => {
    const definition = Array.isArray(command) ? command[0] : command;
    const description = escapeTableCell(definition.description);
    const docPath = getDocRelativePath(rootName);
    return `|[\`clever ${rootName}\`](${docPath})|${description}|`;
  });

  return dedent`
    # clever-tools reference

    This directory contains the documentation for all \`clever\` CLI commands.

    ## ⚙️ Global options

    These options are available for all commands:

    |Name|Description|
    |---|---|
    |${getOptionAliases('color', colorOption)}|${escapeTableCell(colorOption.description)}|
    |${getOptionAliases('verbose', verboseOption)}|${escapeTableCell(verboseOption.description)}|
    |${getOptionAliases('update-notifier', updateNotifierOption)}|${escapeTableCell(updateNotifierOption.description)}|

    ## ➡️ Commands

    |Command|Description|
    |---|---|
    ${commandRows.join('\n')}
  `;
}

/**
 * Generates the aliases for an option.
 * Format: `-a`, `--name`, `--other-alias` `<placeholder>`
 * @param {string} name
 * @param {OptionDefinition} option
 * @param {(schema: any) => boolean} [isBooleanFn]
 * @returns {string}
 */
export function getOptionAliases(name, option, isBooleanFn) {
  const parts = [];

  // Single-letter aliases first
  if (option.aliases) {
    for (const alias of option.aliases) {
      if (alias.length === 1) {
        parts.push(`\`-${alias}\``);
      }
    }
  }

  // Main name
  parts.push(`\`--${name}\``);

  // Other aliases (more than one letter)
  if (option.aliases) {
    for (const alias of option.aliases) {
      if (alias.length > 1) {
        parts.push(`\`--${alias}\``);
      }
    }
  }

  // Placeholder if not a boolean
  if (isBooleanFn && !isBooleanFn(option.schema)) {
    const placeholder = option.placeholder ?? name;
    parts.push(`\`<${placeholder}>\``);
  } else if (!isBooleanFn) {
    // Fallback for global options table (no schema check)
    const placeholder = option.placeholder ?? name;
    if (placeholder !== name || !option.schema) {
      parts.push(`\`<${placeholder}>\``);
    }
  }

  return parts.join(', ');
}

/**
 * Generates the experimental note for a command.
 * @param {CommandDefinition} definition
 * @param {string[]} [parentFeatureFlags=[]] - Feature flags that hide the parents of the command, also needed to call it
 * @returns {string}
 */
export function getExperimentalNote(definition, parentFeatureFlags = []) {
  // The feature flag is what hides a command: it gets the note even without `isExperimental`
  if (!definition.isExperimental && definition.featureFlag == null) {
    return '';
  }

  const lines = ['> [!NOTE]', '> 🧪 **Experimental**: This command may change or be removed in future versions.'];

  const featureFlags = getPathFeatureFlags(definition, parentFeatureFlags);
  if (featureFlags.length > 0) {
    lines.push(`> Enable with: \`clever features enable ${featureFlags.join(',')}\``);
  }

  return lines.join('\n');
}

/**
 * Lists the feature flags to enable to call a command: the ones of its parents, then its own
 * @param {CommandDefinition} definition
 * @param {string[]} parentFeatureFlags
 * @returns {string[]}
 */
function getPathFeatureFlags(definition, parentFeatureFlags) {
  if (definition.featureFlag == null || parentFeatureFlags.includes(definition.featureFlag)) {
    return parentFeatureFlags;
  }
  return [...parentFeatureFlags, definition.featureFlag];
}

/**
 * Generates the full markdown for a root command and all its subcommands.
 * @param {string} name
 * @param {unknown} command
 * @param {MdastRoot | null} ast
 * @returns {string}
 */
export function getRootCommandMarkdown(name, command, ast) {
  const parts = [`# 📖 \`clever ${name}\` command reference`];

  const rootDefinition = Array.isArray(command) ? command[0] : command;
  const experimentalNote = getExperimentalNote(rootDefinition);
  if (experimentalNote) {
    parts.push(experimentalNote);
  }

  const subCommands = getSubCommands(name, command);
  for (const sc of subCommands) {
    // Match on the command path only, so custom sections survive a `since` change (Unreleased -> Since X.Y.Z)
    const headingPrefix = getSubCommandHeadingPrefix(sc.path);
    const subCommandNodes = ast ? getNodesBetweenH2(ast.children, headingPrefix) : [];
    parts.push(getSubCommandMarkdown(sc.path, sc.definition, subCommandNodes, sc.parentStatus));
  }

  return parts.join('\n\n');
}

/**
 * Recursively retrieves all subcommands of a root command.
 * @param {string} name
 * @param {unknown} command
 * @param {string[]} [parentPath=[]]
 * @param {ExperimentalStatus} [parentStatus]
 * @returns {SubCommandEntry[]}
 */
function getSubCommands(name, command, parentPath = [], parentStatus = { featureFlags: [], isExperimental: false }) {
  const result = [];
  const currentPath = [...parentPath, name];

  if (Array.isArray(command)) {
    const [definition, subCommandsMap] = command;
    result.push({ path: currentPath, definition, parentStatus });

    if (subCommandsMap) {
      const status = {
        featureFlags: getPathFeatureFlags(definition, parentStatus.featureFlags),
        isExperimental: parentStatus.isExperimental || definition.isExperimental || definition.featureFlag != null,
      };
      for (const [subName, subCommand] of Object.entries(subCommandsMap)) {
        result.push(...getSubCommands(subName, subCommand, currentPath, status));
      }
    }
  } else {
    result.push({ path: currentPath, definition: command, parentStatus });
  }

  return result;
}

/**
 * Generates the start of the H2 heading for a subcommand, without the version badge.
 * @param {string[]} commandPath
 * @returns {string}
 */
function getSubCommandHeadingPrefix(commandPath) {
  return `## ➡️ \`clever ${commandPath.join(' ')}\``;
}

/**
 * Generates the H2 heading for a subcommand.
 * @param {string[]} commandPath
 * @param {CommandDefinition} definition
 * @returns {string}
 */
export function getSubCommandHeading(commandPath, definition) {
  const since = definition.since == null ? 'Unreleased' : `Since ${definition.since}`;
  return `${getSubCommandHeadingPrefix(commandPath)} <kbd>${since}</kbd>`;
}

/**
 * Generates the full markdown section for a subcommand (heading, description, usage, args, options, custom sections).
 * @param {string[]} path
 * @param {CommandDefinition} definition
 * @param {MdastRootContent[]} subCommandNodes
 * @param {ExperimentalStatus} [parentStatus]
 * @returns {string}
 */
export function getSubCommandMarkdown(
  path,
  definition,
  subCommandNodes,
  parentStatus = { featureFlags: [], isExperimental: false },
) {
  const commandInfo = getCommandInfo(path, definition);

  const parts = [getSubCommandHeading(path, definition)];
  // The root command gets its note at the top of the page. A nested command gets one here only when it adds something
  // to the note of its parents: a flag of its own, not the one of a parent (`k8s nodegroups` under `k8s`), or the
  // experimental status of a command under parents that are not. Its note gives the flags of its parents too
  const addsFlag = definition.featureFlag != null && !parentStatus.featureFlags.includes(definition.featureFlag);
  const becomesExperimental = definition.isExperimental === true && !parentStatus.isExperimental;
  const experimentalNote =
    path.length > 1 && (addsFlag || becomesExperimental)
      ? getExperimentalNote(definition, parentStatus.featureFlags)
      : '';
  if (experimentalNote) {
    parts.push(experimentalNote);
  }
  parts.push(definition.description);
  parts.push(`\`\`\`bash\n${commandInfo.usage}\n\`\`\``);

  if (commandInfo.args) {
    const rows = commandInfo.args.map((arg) => {
      let description = arg.description;
      if (arg.enumValues) {
        description += ` (${arg.enumValues.join(', ')})`;
      }
      if (arg.optional) {
        description += ` *${arg.optional}*`;
      }
      return `|\`${escapeTableCell(arg.name)}\`|${escapeTableCell(description)}|`;
    });
    parts.push(dedent`
      ${ARGUMENTS_HEADING}

      |Name|Description|
      |---|---|
      ${rows.join('\n')}
    `);
  }

  if (commandInfo.options) {
    if (commandInfo.options.length > 0) {
      const rows = commandInfo.options.map((opt) => {
        const placeholder = opt.placeholder ? ` \`${opt.placeholder}\`` : '';
        const aliases = formatCodeList(opt.aliases) + placeholder;
        let description = opt.description;
        if (opt.enumValues) {
          description += ` (${opt.enumValues.join(', ')})`;
        }
        if (opt.deprecated) {
          description += ` *${opt.deprecated}*`;
        }
        if (opt.experimental) {
          description += ` *(experimental, enable with \`clever features enable ${opt.experimental}\`)*`;
        }
        if (opt.required) {
          description += ` **${opt.required}**`;
        }
        if (opt.default) {
          description += ` ${opt.default}`;
        }
        return `|${escapeTableCell(aliases)}|${escapeTableCell(description)}|`;
      });
      parts.push(dedent`
        ${OPTIONS_HEADING}

        |Name|Description|
        |---|---|
        ${rows.join('\n')}
      `);
    }
  }

  // Find custom H3 sections (not Arguments or Options)
  const customSections = getCustomH3Sections(subCommandNodes);
  for (const section of customSections) {
    parts.push(stringifyMarkdown({ type: 'root', children: section.nodes }));
  }

  return parts.join('\n\n');
}

/**
 * Extracts custom H3 sections (not Arguments or Options) from subcommand nodes.
 * @param {MdastRootContent[]} nodes
 * @returns {Array<{heading: MdastRootContent, nodes: MdastRootContent[]}>}
 */
function getCustomH3Sections(nodes) {
  /** @type {Array<{heading: MdastRootContent, nodes: MdastRootContent[]}>} */
  const sections = [];
  /** @type {{ heading: MdastRootContent, nodes: MdastRootContent[], isGenerated: boolean } | null} */
  let currentSection = null;

  for (const node of nodes) {
    if (node.type === 'heading' && node.depth === 3) {
      const text = stringifyMarkdown(node);
      const isGenerated = text === ARGUMENTS_HEADING || text === OPTIONS_HEADING;

      if (currentSection && !currentSection.isGenerated) {
        sections.push({ heading: currentSection.heading, nodes: currentSection.nodes });
      }

      currentSection = {
        heading: node,
        nodes: [node],
        isGenerated,
      };
    } else if (currentSection) {
      currentSection.nodes.push(node);
    }
  }

  // Don't forget the last section
  if (currentSection && !currentSection.isGenerated) {
    sections.push({ heading: currentSection.heading, nodes: currentSection.nodes });
  }

  return sections;
}
