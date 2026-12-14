import openPage from 'open';
import { config } from '../config/config.js';
import { AI_AGENT } from '../lib/ai-agent.js';
import { Logger } from '../logger.js';

// Inspirations:
// https://github.com/sindresorhus/p-defer/blob/master/index.js
// https://github.com/ljharb/promise-deferred/blob/master/index.js

// When you mix async/await APIs with event emitters callbacks, it's hard to keep a proper error flow without a good old deferred.
export class Deferred {
  constructor() {
    this.promise = new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
  }
}

/**
 * Open an absolute URL or a console path in the default browser, or print the URL when an AI agent runs the CLI
 * @param {string} urlOrPath The URL to open
 * @param {string} message The message to display before opening the URL
 * @returns {Promise<import('node:child_process').ChildProcess | undefined>} The browser process once the URL is opened, nothing when it is only printed
 */
export async function openBrowser(urlOrPath, message) {
  const url = urlOrPath.startsWith('/') ? `${config.get('CONSOLE_URL')}${urlOrPath}` : urlOrPath;

  // The browser is the one of the user: the agent can read the URL, or give it to them
  if (AI_AGENT != null) {
    Logger.println(`URL to open in a browser: ${url}`);
    return;
  }

  Logger.debug(`Opening URL "${url}" in browser`);
  Logger.println(`🌐 ${message}`);

  return openPage(url, { wait: false });
}

export function truncateWithEllipsis(length, string) {
  if (string.length > length - 1) {
    return string.substring(0, length - 1) + '…';
  }
  return string;
}
