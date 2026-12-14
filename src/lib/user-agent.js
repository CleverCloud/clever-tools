import pkg from '../../package.json' with { type: 'json' };
import { AI_AGENT } from './ai-agent.js';

/**
 * Build the `User-Agent` header of the requests sent to the API.
 * The version of a preview build holds the name of its branch, which can have characters that a header does not accept.
 * @param {string} version
 * @param {string | null} aiAgent
 * @returns {string}
 */
export function formatUserAgent(version, aiAgent) {
  const product = `clever-tools/${version.replace(/[^a-zA-Z0-9.+_-]+/g, '-')}`;
  return aiAgent != null ? `${product} agent/${aiAgent}` : product;
}

export const USER_AGENT = formatUserAgent(pkg.version, AI_AGENT);
