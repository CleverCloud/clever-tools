import { get as getUser } from '@clevercloud/client/esm/api/v2/organisation.js';
import dedent from 'dedent';
import crypto from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { z } from 'zod';
import pkg from '../../../package.json' with { type: 'json' };
import { baseConfig, config, saveProfile } from '../../config/config.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { formatProfile } from '../../lib/profile.js';
import { assertUserIsPresent } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import { sendToApiWithConfig } from '../../models/send-to-api.js';
import { openBrowser } from '../../models/utils.js';

function randomToken() {
  return crypto.randomBytes(20).toString('base64').replace(/\//g, '-').replace(/\+/g, '_').replace(/=/g, '');
}

const POLLING_INTERVAL = 2000;

const POLLING_MAX_TRY_COUNT = 60;

function pollOauthData(url, tryCount = 0) {
  if (tryCount >= POLLING_MAX_TRY_COUNT) {
    throw new Error('Something went wrong while trying to log you in.');
  }
  if (tryCount > 1 && tryCount % 10 === 0) {
    Logger.println("We're still waiting for the login process (in your browser) to be completed…");
  }

  return globalThis
    .fetch(url)
    .then(async (r) => {
      if (r.status === 404) {
        await delay(POLLING_INTERVAL);
        return pollOauthData(url, tryCount + 1);
      }
      return r.json();
    })
    .catch(async () => {
      throw new Error('Something went wrong while trying to log you in.');
    });
}

async function loginViaConsole(apiHost, consoleTokenUrl) {
  const cliToken = randomToken();

  const consoleUrl = new URL(consoleTokenUrl);
  consoleUrl.searchParams.set('cli_version', pkg.version);
  consoleUrl.searchParams.set('cli_token', cliToken);

  const cliPollUrl = new URL(apiHost);
  cliPollUrl.pathname = '/v2/self/cli_tokens';
  cliPollUrl.searchParams.set('cli_token', cliToken);

  Logger.debug('Try to login to Clever Cloud…');
  function warnBrowserLaunchFailed(error) {
    Logger.warn(`Failed to open your browser automatically (${error.message}).`);
    Logger.println('Open the URL above manually to continue logging in.');
  }

  try {
    const browserProcess = await openBrowser(
      consoleUrl.toString(),
      `Opening ${styleText('blue', consoleUrl.toString())} in your browser to log you in…`,
    );
    browserProcess.once('error', warnBrowserLaunchFailed);
  } catch (error) {
    warnBrowserLaunchFailed(error);
  }

  return pollOauthData(cliPollUrl.toString());
}

/**
 * Find an existing profile matching the target alias.
 * @param {string} alias
 * @returns {import('../../config/config.js').Profile | undefined}
 */
function getExistingTargetProfile(alias) {
  return config.profiles.find((profile) => profile.alias === alias);
}

export const loginCommand = defineCommand({
  description: 'Login to Clever Cloud',
  since: '0.2.0',
  options: {
    token: defineOption({
      name: 'token',
      schema: z.string().optional(),
      description: 'Provide an existing token',
      placeholder: 'token',
    }),
    secret: defineOption({
      name: 'secret',
      schema: z.string().optional(),
      description: 'Provide an existing secret',
      placeholder: 'secret',
    }),
    alias: defineOption({
      name: 'alias',
      aliases: ['a'],
      schema: z
        .string()
        .min(1, { message: 'Profile alias cannot be empty' })
        .regex(/^[a-zA-Z0-9_-]+$/, { message: 'Alias must only contain letters, numbers, hyphens and underscores' })
        .refine((a) => a !== '$env', { message: '"$env" is reserved auth via environment variables' })
        .default('default'),
      description: 'Profile alias',
      placeholder: 'alias',
    }),
    apiHost: defineOption({
      name: 'api-host',
      schema: z.url().optional(),
      description: 'API host URL override',
      placeholder: 'url',
    }),
    consoleUrl: defineOption({
      name: 'console-url',
      schema: z.url().optional(),
      description: 'Console URL override',
      placeholder: 'url',
    }),
    authBridgeHost: defineOption({
      name: 'auth-bridge-host',
      schema: z.url().optional(),
      description: 'Auth bridge URL override',
      placeholder: 'url',
    }),
    sshGateway: defineOption({
      name: 'ssh-gateway',
      schema: z.string().optional(),
      description: 'SSH gateway override',
      placeholder: 'address',
    }),
    consumerKey: defineOption({
      name: 'oauth-consumer-key',
      schema: z.string().optional(),
      description: 'OAuth consumer key override',
      placeholder: 'key',
    }),
    consumerSecret: defineOption({
      name: 'oauth-consumer-secret',
      schema: z.string().optional(),
      description: 'OAuth consumer secret override',
      placeholder: 'secret',
    }),
  },
  async handler(options) {
    const { token, secret } = options;
    const hasToken = token != null;
    const hasSecret = secret != null;
    const existingTargetProfile = getExistingTargetProfile(options.alias);

    if (hasToken !== hasSecret) {
      throw new Error('Both `--token` and `--secret` must be defined');
    }
    if (!hasToken) {
      assertUserIsPresent(
        'This command needs the user to log in from their browser. They have to run it in their own terminal.',
      );
    }

    const apiHost = options.apiHost ?? baseConfig.get('API_HOST');
    const consoleUrl = options.consoleUrl ? `${options.consoleUrl}/cli-oauth` : baseConfig.get('CONSOLE_TOKEN_URL');

    if (!hasToken && existingTargetProfile != null) {
      // KO fallback wording (3 lines):
      // Press Ctrl+C to cancel this login if you do not want to overwrite this profile.
      // Then run clever login --alias <another-alias> to login with a different alias.
      Logger.println(dedent`
        You are already logged in with profile ${styleText('gray', formatProfile(existingTargetProfile))}; this login may overwrite it.
        Press ${styleText('gray', 'Ctrl+C')} to cancel, then run ${styleText('gray', 'clever login --alias <another-alias>')}.
      `);
      Logger.println();
    }

    const oauthData = hasToken ? { token, secret } : await loginViaConsole(apiHost, consoleUrl);

    const user = await getUser({}).then(
      sendToApiWithConfig({
        token: oauthData.token,
        secret: oauthData.secret,
        apiHost,
        consumerKey: options.consumerKey ?? baseConfig.get('OAUTH_CONSUMER_KEY'),
        consumerSecret: options.consumerSecret ?? baseConfig.get('OAUTH_CONSUMER_SECRET'),
      }),
    );

    const overrideEntries = Object.entries({
      API_HOST: options.apiHost,
      CONSOLE_URL: options.consoleUrl,
      AUTH_BRIDGE_HOST: options.authBridgeHost,
      SSH_GATEWAY: options.sshGateway,
      OAUTH_CONSUMER_KEY: options.consumerKey,
      OAUTH_CONSUMER_SECRET: options.consumerSecret,
    }).filter(([, v]) => v != null);

    const profile = {
      alias: options.alias,
      token: oauthData.token,
      secret: oauthData.secret,
      expirationDate: oauthData.expirationDate,
      userId: user.id,
      email: user.email,
      overrides: overrideEntries.length > 0 ? Object.fromEntries(overrideEntries) : undefined,
    };

    await saveProfile(profile);

    Logger.printSuccess(`Login successful as ${styleText('green', formatProfile(profile))}`);
  },
});
