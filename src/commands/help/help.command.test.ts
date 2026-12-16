import assert from 'node:assert';
import { describe, it } from 'node:test';
import { assertCleverResult } from '../../../test/assert-clever-result.ts';
import { setupCleverSandbox } from '../../../test/setup-clever-sandbox.ts';
import type { CommandHelp } from '../../lib/command-help.types.d.ts';

const WEBHOOKS_ADD_HELP: CommandHelp = {
  command: 'clever webhooks add',
  description: 'Register webhook to be called when events happen',
  status: 'stable',
  usage: 'clever webhooks add <name> <url> [options]',
  runnable: true,
  examples: [],
  commands: [],
  arguments: [
    { name: 'name', description: 'Notification name', type: 'string', required: true, default: null, values: null },
    { name: 'url', description: 'Webhook URL', type: 'string', required: true, default: null, values: null },
  ],
  options: [
    {
      name: 'event',
      status: 'stable',
      flags: ['--event'],
      placeholder: 'event-type',
      multiple: false,
      description: 'Restrict notifications to specific event types',
      type: 'string',
      required: false,
      default: null,
      values: null,
      deprecated: null,
    },
    {
      name: 'format',
      status: 'stable',
      flags: ['--format'],
      placeholder: 'format',
      multiple: false,
      description: "Format of the body sent to the webhook ('raw', 'slack', 'gitter', or 'flowdock')",
      type: 'string',
      required: false,
      default: 'raw',
      values: null,
      deprecated: null,
    },
    {
      name: 'org',
      status: 'stable',
      flags: ['-o', '--org', '--owner'],
      placeholder: 'org-id|org-name',
      multiple: false,
      description: 'Organisation to target by its ID (or name, if unambiguous)',
      type: 'string',
      required: false,
      default: null,
      values: null,
      deprecated: null,
    },
    {
      name: 'service',
      status: 'stable',
      flags: ['--service'],
      placeholder: 'service-id',
      multiple: false,
      description: 'Restrict notifications to specific applications and add-ons (requires --org)',
      type: 'string',
      required: false,
      default: null,
      values: null,
      deprecated: null,
    },
  ],
};

function parseHelp(stdout: string): CommandHelp {
  return JSON.parse(stdout) as CommandHelp;
}

function getOption(help: CommandHelp | undefined, name: string) {
  return help?.options.find((option) => option.name === name);
}

describe('clever help', () => {
  const { envMock, fsMock, runClever } = setupCleverSandbox();

  describe('Happy path', () => {
    it('should print the root help and exit with code 0', async () => {
      const result = await runClever(['help']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          CLI tool to manage Clever Cloud's data and products

          USAGE
            clever [options]

          COMMANDS
            accesslogs               Fetch access logs
            activity                 Show last deployments of an application
            addon                    Manage add-ons
            applications             List linked applications
            cancel-deploy            Cancel an ongoing deployment
            config                   Display or edit the configuration of your application
            config-provider          Manage configuration providers
            console                  Open an application in the Console
            create                   Create an application
            curl                     Query Clever Cloud's API using Clever Tools credentials
            database                 Manage databases and backups
            delete                   Delete an application
            deploy                   Deploy an application
            diag                     Diagnose the current installation (prints various informations for support)
            domain                   Manage domain names for an application
            drain                    Manage drains
            emails                   Manage email addresses of the current user
            env                      Manage environment variables of an application
            features                 Manage Clever Tools experimental features
            help                     Display help about the Clever Cloud CLI
            instances                List instances of an application
            kv                       Send a raw command to a Materia KV or Redis® add-on
            link                     Link this repo to an existing application
            login                    Login to Clever Cloud
            logout                   Logout from Clever Cloud
            logs                     Fetch application logs, continuously
            make-default             Make a linked application the default one
            members                  Manage the members of an organisation
            notify-email             Manage email notifications
            oauth-consumers          Manage OAuth consumers used with a Clever Cloud login
            open                     Open an application in the Console
            orgs                     Manage organisations
            profile                  Display the profile of the current user
            published-config         Manage the configuration made available to other applications by this application
            rebuild                  Restart an application without using cache
            restart                  Start or restart an application
            scale                    Change scalability of an application
            service                  Manage service dependencies
            ssh                      Connect to running instances through SSH
            ssh-keys                 Manage SSH keys of the current user
            status                   See the status of an application
            stop                     Stop a running application
            tcp-redirs               Control the TCP redirections from reverse proxies to your application
            tokens                   Manage API tokens to query Clever Cloud API from http://127.0.0.1:2
            unlink                   Unlink this repo from an existing application
            version                  Display the clever-tools version
            webhooks                 Manage webhooks

          OPTIONS
                --color              Choose whether to print colors or not. You can also use --no-color (default: true)
            -?, --help               Display help about this program, as JSON with --format json
                --update-notifier    Choose whether to use update notifier or not. You can also use --no-update-notifier (default: true)
            -v, --verbose            Verbose output
            -V, --version            Display the version of this program
        `,
      });
    });

    it('with a command name, should print the help of this command', async () => {
      const result = await runClever(['help', 'env', 'set']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Add or update an environment variable named <variable-name> with the value <variable-value>

          USAGE
            clever env set <variable-name> <variable-value> [options]

          ARGUMENTS
            variable-name                  Name of the environment variable
            variable-value                 Value of the environment variable

          OPTIONS
            -a, --alias <alias>            Short name for the application
                --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
        `,
      });
    });

    it('with a group command name, should print its help with the subcommands', async () => {
      const result = await runClever(['help', 'drain', 'create']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Create a drain

          USAGE
            clever drain create

          COMMANDS
            betterstack      Create a Better Stack drain
            datadog          Create a Datadog drain
            elasticsearch    Create an Elasticsearch drain
            newrelic         Create a New Relic drain
            ovh-tcp          Create an OVH TCP drain
            raw-http         Create a raw HTTP drain
            sekoia           Create a Sekoia.io drain
            splunk           Create a Splunk HEC drain
            syslog-tcp       Create a Syslog TCP drain
            syslog-udp       Create a Syslog UDP drain
        `,
      });
    });

    it('with an unknown command name, should print the root help and exit with code 0', async () => {
      const result = await runClever(['help', 'unknown']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          CLI tool to manage Clever Cloud's data and products

          USAGE
            clever [options]

          COMMANDS
            accesslogs               Fetch access logs
            activity                 Show last deployments of an application
            addon                    Manage add-ons
            applications             List linked applications
            cancel-deploy            Cancel an ongoing deployment
            config                   Display or edit the configuration of your application
            config-provider          Manage configuration providers
            console                  Open an application in the Console
            create                   Create an application
            curl                     Query Clever Cloud's API using Clever Tools credentials
            database                 Manage databases and backups
            delete                   Delete an application
            deploy                   Deploy an application
            diag                     Diagnose the current installation (prints various informations for support)
            domain                   Manage domain names for an application
            drain                    Manage drains
            emails                   Manage email addresses of the current user
            env                      Manage environment variables of an application
            features                 Manage Clever Tools experimental features
            help                     Display help about the Clever Cloud CLI
            instances                List instances of an application
            kv                       Send a raw command to a Materia KV or Redis® add-on
            link                     Link this repo to an existing application
            login                    Login to Clever Cloud
            logout                   Logout from Clever Cloud
            logs                     Fetch application logs, continuously
            make-default             Make a linked application the default one
            members                  Manage the members of an organisation
            notify-email             Manage email notifications
            oauth-consumers          Manage OAuth consumers used with a Clever Cloud login
            open                     Open an application in the Console
            orgs                     Manage organisations
            profile                  Display the profile of the current user
            published-config         Manage the configuration made available to other applications by this application
            rebuild                  Restart an application without using cache
            restart                  Start or restart an application
            scale                    Change scalability of an application
            service                  Manage service dependencies
            ssh                      Connect to running instances through SSH
            ssh-keys                 Manage SSH keys of the current user
            status                   See the status of an application
            stop                     Stop a running application
            tcp-redirs               Control the TCP redirections from reverse proxies to your application
            tokens                   Manage API tokens to query Clever Cloud API from http://127.0.0.1:2
            unlink                   Unlink this repo from an existing application
            version                  Display the clever-tools version
            webhooks                 Manage webhooks

          OPTIONS
                --color              Choose whether to print colors or not. You can also use --no-color (default: true)
            -?, --help               Display help about this program, as JSON with --format json
                --update-notifier    Choose whether to use update notifier or not. You can also use --no-update-notifier (default: true)
            -v, --verbose            Verbose output
            -V, --version            Display the version of this program
        `,
      });
    });

    it('with a command name followed by an unknown word, should print the help of the command', async () => {
      const result = await runClever(['help', 'env', 'unknown']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Manage environment variables of an application

          USAGE
            clever env [options]

          COMMANDS
            import                         Load environment variables from STDIN
            import-vars                    Add or update environment variables named <variable-names> (comma-separated), taking their values from the current environment
            rm                             Remove an environment variable from an application
            set                            Add or update an environment variable named <variable-name> with the value <variable-value>

          OPTIONS
                --add-export               Display sourceable env variables setting (deprecated, use \`--format shell\` instead)
            -a, --alias <alias>            Short name for the application
                --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
            -F, --format <format>          Output format (human, json, shell) (default: human)
        `,
      });
    });

    it('with help as command name, should print the help of the help command', async () => {
      const result = await runClever(['help', 'help']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Display help about the Clever Cloud CLI

          USAGE
            clever help [<command>] [options]

          ARGUMENTS
            command                  Command to get the help of, followed by its subcommands if any (e.g. env set) (optional)

          OPTIONS
            -F, --format <format>    Output format (human, json) (default: human)
        `,
      });
    });

    it('with --help, should print the same help as without', async () => {
      const result = await runClever(['help', '--help']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Display help about the Clever Cloud CLI

          USAGE
            clever help [<command>] [options]

          ARGUMENTS
            command                  Command to get the help of, followed by its subcommands if any (e.g. env set) (optional)

          OPTIONS
            -F, --format <format>    Output format (human, json) (default: human)
        `,
      });
    });

    it('with AI_AGENT, should end the root help with facts for AI agents', async () => {
      envMock.set('AI_AGENT', 'opencode');

      const result = await runClever(['help']);

      assertCleverResult(
        { ...result, stdout: result.stdout.slice(result.stdout.indexOf('AI AGENTS')) },
        {
          exitCode: 0,
          stdoutText: `
            AI AGENTS
              A --format option described as "Output format" accepts json
              logs and accesslogs stream until they are stopped: --until now ends them, and --format json needs such a limit
              Questions are never asked: a command that needs an answer fails, --yes confirms once the user has agreed
              Agent skill: https://github.com/CleverCloud/clever-tools/tree/master/skills/clever-tools
              Documentation: https://www.clever.cloud/developers/llms.txt
          `,
        },
      );
    });

    it('with AI_AGENT and a command name, should print the same help as without', async () => {
      envMock.set('AI_AGENT', 'opencode');

      const result = await runClever(['help', 'env', 'set']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          Add or update an environment variable named <variable-name> with the value <variable-value>

          USAGE
            clever env set <variable-name> <variable-value> [options]

          ARGUMENTS
            variable-name                  Name of the environment variable
            variable-value                 Value of the environment variable

          OPTIONS
            -a, --alias <alias>            Short name for the application
                --app <app-id|app-name>    Application to manage by its ID (or name, if unambiguous)
        `,
      });
    });

    it('with the experimental features enabled, should list their commands with a [BETA] suffix', async () => {
      fsMock.writeExperimentalFeaturesFile({ k8s: true, ng: true, operators: true });

      const result = await runClever(['help']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutText: `
          CLI tool to manage Clever Cloud's data and products

          USAGE
            clever [options]

          COMMANDS
            accesslogs               Fetch access logs
            activity                 Show last deployments of an application
            addon                    Manage add-ons
            applications             List linked applications
            cancel-deploy            Cancel an ongoing deployment
            config                   Display or edit the configuration of your application
            config-provider          Manage configuration providers
            console                  Open an application in the Console
            create                   Create an application
            curl                     Query Clever Cloud's API using Clever Tools credentials
            database                 Manage databases and backups
            delete                   Delete an application
            deploy                   Deploy an application
            diag                     Diagnose the current installation (prints various informations for support)
            domain                   Manage domain names for an application
            drain                    Manage drains
            emails                   Manage email addresses of the current user
            env                      Manage environment variables of an application
            features                 Manage Clever Tools experimental features
            help                     Display help about the Clever Cloud CLI
            instances                List instances of an application
            k8s                      Manage Kubernetes clusters [BETA]
            keycloak                 Manage Clever Cloud Keycloak services [BETA]
            kv                       Send a raw command to a Materia KV or Redis® add-on
            link                     Link this repo to an existing application
            login                    Login to Clever Cloud
            logout                   Logout from Clever Cloud
            logs                     Fetch application logs, continuously
            make-default             Make a linked application the default one
            matomo                   Manage Clever Cloud Matomo services [BETA]
            members                  Manage the members of an organisation
            metabase                 Manage Clever Cloud Metabase services [BETA]
            ng                       List Network Groups [BETA]
            notify-email             Manage email notifications
            oauth-consumers          Manage OAuth consumers used with a Clever Cloud login
            open                     Open an application in the Console
            orgs                     Manage organisations
            otoroshi                 Manage Clever Cloud Otoroshi services [BETA]
            profile                  Display the profile of the current user
            published-config         Manage the configuration made available to other applications by this application
            rebuild                  Restart an application without using cache
            restart                  Start or restart an application
            scale                    Change scalability of an application
            service                  Manage service dependencies
            ssh                      Connect to running instances through SSH
            ssh-keys                 Manage SSH keys of the current user
            status                   See the status of an application
            stop                     Stop a running application
            tcp-redirs               Control the TCP redirections from reverse proxies to your application
            tokens                   Manage API tokens to query Clever Cloud API from http://127.0.0.1:2
            unlink                   Unlink this repo from an existing application
            version                  Display the clever-tools version
            webhooks                 Manage webhooks

          OPTIONS
                --color              Choose whether to print colors or not. You can also use --no-color (default: true)
            -?, --help               Display help about this program, as JSON with --format json
                --update-notifier    Choose whether to use update notifier or not. You can also use --no-update-notifier (default: true)
            -v, --verbose            Verbose output
            -V, --version            Display the version of this program
        `,
      });
    });

    it('with a command behind an experimental feature not enabled, should fail with the command to enable it', async () => {
      const result = await runClever(['help', 'k8s']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] clever k8s is an experimental command, enable it with: clever features enable k8s',
      });
    });

    it('with an option value that is the name of a command not enabled, should print the help of the command called', async () => {
      const result = await runClever(['--app', 'k8s', 'version', '--help']);

      assertCleverResult(result, {
        exitCode: 0,
        stdoutMatch: /^Display the clever-tools version\n/,
      });
    });

    describe('with the JSON format', () => {
      it('with --format json, should print the root help as JSON', async () => {
        const result = await runClever(['help', '--format', 'json']);

        assert.strictEqual(result.exitCode, 0);
        const help = parseHelp(result.stdout);
        assert.strictEqual(help.command, 'clever');
        assert.deepStrictEqual(
          help.commands.find(({ name }) => name === 'env'),
          {
            name: 'env',
            description: 'Manage environment variables of an application',
            status: 'stable',
            hasCommands: true,
          },
        );
        assert.ok(!help.commands.some(({ name }) => name === 'k8s'), 'k8s is behind a disabled feature flag');
      });

      it('with a command name and -F json, should print the help of this command as JSON', async () => {
        const result = await runClever(['help', 'webhooks', 'add', '-F', 'json']);

        assertCleverResult(result, { exitCode: 0, stdoutJson: WEBHOOKS_ADD_HELP });
      });

      it('with --help and --format json on a command, should print the same JSON without running the command', async () => {
        const result = await runClever(['webhooks', 'add', 'name', 'https://example.com', '--help', '--format=json']);

        assertCleverResult(result, { exitCode: 0, stdoutJson: WEBHOOKS_ADD_HELP });
      });

      it('with an enabled experimental command, should print its status and the one of its subcommands', async () => {
        fsMock.writeExperimentalFeaturesFile({ k8s: true });

        const result = await runClever(['k8s', 'version', '--help', '--format', 'json', '--color', 'true']);

        assert.strictEqual(result.exitCode, 0);
        const help = parseHelp(result.stdout);
        assert.strictEqual(help.status, 'beta');
        assert.deepStrictEqual(help.commands, [
          {
            name: 'check',
            description: 'Check the version of a Kubernetes cluster, and offer to upgrade it',
            status: 'beta',
            hasCommands: false,
          },
          {
            name: 'update',
            description: 'Update a Kubernetes cluster to a target version',
            status: 'beta',
            hasCommands: false,
          },
        ]);
      });

      it('with an enabled experimental command and colors, should print its description without the [BETA] suffix', async () => {
        fsMock.writeExperimentalFeaturesFile({ k8s: true });

        const result = await runClever(['help', '--format', 'json', '--color', 'true']);

        assert.deepStrictEqual(
          parseHelp(result.stdout).commands.find(({ name }) => name === 'k8s'),
          { name: 'k8s', description: 'Manage Kubernetes clusters', status: 'beta', hasCommands: true },
        );
      });

      it('with a deprecated flag, should print why it is deprecated', async () => {
        const result = await runClever(['deploy', '--help', '-F', 'json']);

        assert.deepStrictEqual(getOption(parseHelp(result.stdout), 'follow'), {
          name: 'follow',
          status: 'stable',
          flags: ['--follow'],
          placeholder: null,
          description: 'Continue to follow logs after deployment has ended',
          type: 'boolean',
          required: false,
          default: false,
          values: null,
          multiple: false,
          deprecated: 'use `--exit-on never` instead',
        });
      });

      it('with an option that accepts a number, should print its type and its default value', async () => {
        const result = await runClever(['instances', '--help', '-F', 'json']);

        const limit = getOption(parseHelp(result.stdout), 'limit');
        assert.strictEqual(limit?.type, 'number');
        assert.strictEqual(limit?.default, 100);
      });

      it('with an option that transforms its value before checking it, should print the accepted values', async () => {
        const result = await runClever(['members', 'list', '--help', '-F', 'json']);

        assert.deepStrictEqual(getOption(parseHelp(result.stdout), 'role')?.values, [
          'admin',
          'manager',
          'developer',
          'accounting',
        ]);
      });

      it('with an option that can be repeated, should tell that it accepts several values', async () => {
        const result = await runClever(['addon', 'create', '--help', '-F', 'json']);

        assert.strictEqual(getOption(parseHelp(result.stdout), 'option')?.multiple, true);
      });

      it('with an enabled experimental option of a stable command, should print its status', async () => {
        fsMock.writeExperimentalFeaturesFile({ tags: true });

        const result = await runClever(['members', 'list', '--help', '-F', 'json']);

        const help = parseHelp(result.stdout);
        assert.strictEqual(help.status, 'stable');
        assert.strictEqual(getOption(help, 'tag')?.status, 'beta');
        assert.strictEqual(getOption(help, 'role')?.status, 'stable');
      });

      it('with a group that only holds subcommands, should tell that it is not runnable', async () => {
        const result = await runClever(['drain', 'create', '--help', '-F', 'json']);

        assert.strictEqual(parseHelp(result.stdout).runnable, false);
      });

      it('with a command that has examples, should print them without the empty lines', async () => {
        const result = await runClever(['kv', '--help', '-F', 'json']);

        const { examples } = parseHelp(result.stdout);
        assert.strictEqual(examples[0], 'clever kv myMateriaKV SET myKey myValue');
        assert.ok(!examples.includes(''));
      });

      it('with a value for an argument of a group, should print the help of the group', async () => {
        const result = await runClever(['database', 'backups', 'my-db', '--help', '-F', 'json']);

        assert.strictEqual(result.exitCode, 0);
        const help = parseHelp(result.stdout);
        assert.strictEqual(help.command, 'clever database backups');
        assert.strictEqual(help.runnable, true);
      });

      it('with another format, should print the help for humans', async () => {
        const result = await runClever(['env', '--help', '--format', 'shell']);

        assert.strictEqual(result.exitCode, 0);
        assert.match(result.stdout, /^Manage environment variables of an application\n/);
      });

      it('with --format json after --, should print the help for humans', async () => {
        const result = await runClever(['env', 'set', '--help', '--', '--format', 'json']);

        assert.strictEqual(result.exitCode, 0);
        assert.match(result.stdout, /^Add or update an environment variable/);
      });
    });
  });

  describe('CLI errors', () => {
    it('with an unknown command name and --format json, should print an error', async () => {
      const result = await runClever(['help', 'env', 'unknown', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] Unknown command: clever env unknown',
      });
    });

    it('with a command behind an experimental feature not enabled and --format json, should fail with the command to enable it', async () => {
      const result = await runClever(['k8s', 'list', '--help', '--format', 'json']);

      assertCleverResult(result, {
        exitCode: 1,
        stderrText: '[ERROR] clever k8s is an experimental command, enable it with: clever features enable k8s',
      });
    });

    it('with a usage error and --format json, should print the help for humans', async () => {
      const result = await runClever(['drain', 'create', '--format', 'json']);

      assert.strictEqual(result.exitCode, 1);
      assert.match(result.stdout, /^Unknown option: format\n\nCreate a drain\n\nUSAGE\n/);
    });
  });
});
