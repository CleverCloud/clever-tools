import { checkbox, confirm as confirmPrompt, input, password, select } from '@inquirer/prompts';
import { AI_AGENT } from './ai-agent.js';
import { unwrapSchema } from './zod-utils.js';

// Errors for AI agents: they must not decide for the user, so each error says what is expected from the user
const CONFIRMATION_NEEDED = 'This command needs the confirmation of the user. Once they have agreed, use --yes.';
const CHOICE_NEEDED = 'This command needs a choice the user made or approved.';

/**
 * @param {string} message
 * @param {string} aiAgentError Error for an AI agent, which must not know the secret
 */
export async function promptSecret(message, aiAgentError) {
  assertNoAiAgent(aiAgentError);
  return password({ message, mask: true }).catch(exitOnPromptError);
}

/**
 * @param {string} message
 * @param {string} rejectionMessage
 * @param {boolean} [defaultAnswer=true]
 */
export async function confirm(message, rejectionMessage, defaultAnswer = true) {
  assertNoAiAgent(CONFIRMATION_NEEDED);
  const answer = await confirmPrompt({ message, default: defaultAnswer }).catch(exitOnPromptError);
  if (!answer) {
    throw new Error(rejectionMessage);
  }

  return answer;
}

/**
 * @param {string} message
 * @param {boolean} [defaultAnswer=true]
 * @param {string} [aiAgentError] Error for an AI agent, when `--yes` is not the only answer
 */
export async function ask(message, defaultAnswer = true, aiAgentError = CONFIRMATION_NEEDED) {
  assertNoAiAgent(aiAgentError);
  return confirmPrompt({ message, default: defaultAnswer }).catch(exitOnPromptError);
}

/**
 * @param {string} message
 * @param {string} rejectionMessage
 * @param {string} expectedAnswer
 */
export async function confirmAnswer(message, rejectionMessage, expectedAnswer) {
  assertNoAiAgent(CONFIRMATION_NEEDED);
  const answer = await input({ message }).catch(exitOnPromptError);
  if (answer !== expectedAnswer) {
    throw new Error(rejectionMessage);
  }
}

/**
 * @param {string} message
 * @param {Array<unknown>} choices
 * @param {string} [nonInteractiveHint] How to achieve the same result without a prompt (e.g. an option to use)
 */
export function selectAnswer(message, choices, nonInteractiveHint) {
  assertNoAiAgent(nonInteractiveHint != null ? `${CHOICE_NEEDED} ${nonInteractiveHint}` : CHOICE_NEEDED);
  assertInteractiveTerminal(nonInteractiveHint);
  return select({ message, choices }).catch(exitOnPromptError);
}

/**
 * @param {string} message
 * @param {Array<unknown>} choices
 * @param {string} [nonInteractiveHint] How to achieve the same result without a prompt (e.g. an option to use)
 */
export function promptCheckbox(message, choices, nonInteractiveHint) {
  assertNoAiAgent(nonInteractiveHint != null ? `${CHOICE_NEEDED} ${nonInteractiveHint}` : CHOICE_NEEDED);
  assertInteractiveTerminal(nonInteractiveHint);
  return checkbox({ message, choices }).catch(exitOnPromptError);
}

/**
 * Prompt the user for a text value based on an option definition.
 * Derives the prompt message from option.description and validation from option.schema.
 * @param {import('./define-option.types.js').OptionDefinition} option
 * @param {string} [defaultValue]
 * @returns {Promise<string>}
 */
export async function promptTextOption(option, defaultValue) {
  assertNoAiAgent(formatMissingValues([option]));
  const message = `${option.description}:`;
  const innerSchema = unwrapSchema(option.schema);
  const validate = (value) => {
    const result = innerSchema.safeParse(value);
    return result.success || result.error.issues[0]?.message || 'Invalid value';
  };
  return input({ message, default: defaultValue, validate }).catch(exitOnPromptError);
}

/**
 * Prompt the user for a free text value.
 * @param {string} message
 * @param {(value: string) => true | string} [validate] Returns `true` when valid, an error message otherwise
 * @returns {Promise<string>}
 */
export async function promptText(message, validate) {
  assertNoAiAgent('This command needs a value the user gave or approved.');
  return input({ message, validate }).catch(exitOnPromptError);
}

/**
 * Format the error for an AI agent that runs a command without the options it needs.
 * @param {Array<import('./define-option.types.js').OptionDefinition>} options
 * @returns {string}
 */
export function formatMissingValues(options) {
  const names = options.map((option) => `--${option.name}`).join(', ');
  return `This command needs values that are missing. Use ${names} with values the user gave or approved.`;
}

/**
 * Throw an error when an AI agent runs the command: it can have a terminal, but must not answer for the user.
 * @param {string} [message] What is expected from the user, then the option to use. Defaults to a confirmation with `--yes`.
 */
export function assertNoAiAgent(message = CONFIRMATION_NEEDED) {
  if (AI_AGENT != null) {
    throw new Error(message);
  }
}

/**
 * Throw an explicit error when no interactive terminal is available.
 *
 * Raw-mode prompts (select, checkbox) need a TTY on stdin. Without one (CI, scripts,
 * pipes, `< /dev/null`), Inquirer reads EOF and throws ExitPromptError, which
 * exitOnPromptError turns into a silent `process.exit(1)` — indistinguishable from a
 * user pressing Ctrl+C. Guarding up front lets us surface a clear message instead.
 * @param {string} [hint] How to achieve the same result without a prompt (e.g. an option to use)
 */
export function assertInteractiveTerminal(hint) {
  if (!process.stdin.isTTY) {
    const suffix = hint != null ? ` ${hint}` : '';
    throw new Error(`This command requires an interactive terminal.${suffix}`);
  }
}

function exitOnPromptError(error) {
  if (error instanceof Error && error.name === 'ExitPromptError') {
    process.exit(1);
  }
  throw error;
}
