const DISABLED_VALUES = ['0', 'false', 'no', 'off'];
const UNNAMED_VALUES = ['1', 'true', 'yes', 'on'];
const UNKNOWN_AGENT = 'unknown';
const MAX_LENGTH = 64;

/**
 * Get the name of an AI agent from the value of the `AI_AGENT` environment variable.
 * The value comes from outside: the name only keeps characters that are safe in an HTTP header.
 * @param {string | undefined} value
 * @returns {string | null} `null` without an AI agent, `unknown` when the agent does not give its name
 */
export function parseAiAgent(value) {
  const rawName = (value ?? '').trim();
  if (rawName === '' || DISABLED_VALUES.includes(rawName.toLowerCase())) {
    return null;
  }
  if (UNNAMED_VALUES.includes(rawName.toLowerCase())) {
    return UNKNOWN_AGENT;
  }
  const name = rawName
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .slice(0, MAX_LENGTH)
    .replace(/^-+|-+$/g, '');
  return name === '' ? UNKNOWN_AGENT : name;
}

/**
 * Name of the AI agent running the CLI, `null` when there is none.
 * Anyone can set or unset `AI_AGENT`: use it to adapt what the CLI displays or asks, never to grant or deny a right.
 * See https://github.com/agentsmd/agents.md/issues/136
 */
export const AI_AGENT = parseAiAgent(process.env.AI_AGENT);
