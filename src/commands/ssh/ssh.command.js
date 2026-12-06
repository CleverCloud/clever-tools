import { spawn } from 'node:child_process';
import { z } from 'zod';
import { config } from '../../config/config.js';
import { AI_AGENT } from '../../lib/ai-agent.js';
import { defineCommand } from '../../lib/define-command.js';
import { defineOption } from '../../lib/define-option.js';
import { selectAnswer } from '../../lib/prompts.js';
import { styleText } from '../../lib/style-text.js';
import { Logger } from '../../logger.js';
import * as Application from '../../models/application.js';
import { listInstances } from '../../models/instances.js';
import { runSshCommand } from '../../models/run-ssh-command.js';
import { aliasOption, appIdOrNameOption } from '../global.options.js';

/** @typedef {import('../../models/instances.js').Instance} Instance */

export const sshCommand = defineCommand({
  description: 'Connect to running instances through SSH',
  since: '0.7.0',
  options: {
    identityFile: defineOption({
      name: 'identity-file',
      schema: z.string().optional(),
      description: 'SSH identity file',
      aliases: ['i'],
      placeholder: 'identity-file',
    }),
    command: defineOption({
      name: 'command',
      schema: z.string().optional(),
      description: 'Execute a command on the remote instance and exit',
      aliases: ['c'],
      placeholder: 'command',
    }),
    appHome: defineOption({
      name: 'app-home',
      schema: z.boolean().default(false),
      description: 'Run the command from `$APP_HOME` (requires `--command`)',
    }),
    instance: defineOption({
      name: 'instance',
      // Most specific first: z.union keeps the first match and an ID accepts any string
      schema: z
        .union([z.literal('any'), z.string().regex(/^\d+$/).transform(Number).pipe(z.int()), z.string().min(1)])
        .optional(),
      description:
        'Instance to connect to, by ID or number, or `any` (skips interactive selection). Build VMs are only picked by ID, or by `any` when no other instance is running',
      placeholder: 'instance-id|number|any',
    }),
    alias: aliasOption,
    app: appIdOrNameOption,
  },
  args: [],
  async handler(options) {
    const { alias, app: appIdOrName, identityFile, command, appHome, instance } = options;

    // Interactive sessions get the app ID as their remote command, there is nowhere to inject a `cd`
    if (appHome && command == null) {
      throw new Error('--app-home requires --command');
    }

    const { appId, ownerId } = await Application.resolveId(appIdOrName, alias);

    if (appHome) {
      // Docker sessions open in the container's WORKDIR, where $APP_HOME (a path on the host VM) doesn't exist
      const app = await Application.get(ownerId, appId);
      if (app.instance.variant.slug === 'docker') {
        throw new Error(
          "--app-home is not available for Docker applications, SSH sessions already open in the container's WORKDIR",
        );
      }
    }

    const instances = await listInstances({ ownerId, appId, onlyRunning: true });

    if (instances.length === 0) {
      throw new Error('No running instances found for this application');
    }

    // Build VMs also carry number 0, keep them last
    // Instances have no number at the very beginning of booting
    // Numbers restart at 0 on each deployment, instances sharing a number are ordered newest first
    const sortedInstances = instances.toSorted((a, b) => {
      return (
        Number(a.isBuildVm) - Number(b.isBuildVm) ||
        (a.instanceNumber ?? Infinity) - (b.instanceNumber ?? Infinity) ||
        b.createdAt.localeCompare(a.createdAt)
      );
    });

    const canSelectInstance = AI_AGENT == null && process.stdin.isTTY;
    if (instance == null && sortedInstances.length > 1 && !canSelectInstance) {
      throw new Error(`Multiple instances are running, pick one with --instance:\n${formatInstances(sortedInstances)}`);
    }

    let sshTarget;
    if (instance != null) {
      const selectedInstance = selectInstance(sortedInstances, instance);
      if (selectedInstance == null) {
        throw new Error(
          `No instance ${styleText('red', String(instance))} on this application, pick one with --instance:\n${formatInstances(sortedInstances)}`,
        );
      }
      sshTarget = selectedInstance.id;
    } else if (sortedInstances.length === 1) {
      sshTarget = sortedInstances[0].id;
    } else {
      const choices = sortedInstances.map((i) => ({
        name: `${i.name ?? '?'} - ${i.isBuildVm ? 'Build instance' : `Instance ${i.instanceNumber ?? '?'}`} - ${i.state} (${i.id})`,
        value: i.id,
      }));
      sshTarget = await selectAnswer('Select an instance:', choices);
    }

    const sshParams = [];
    // Clever Cloud SSH only accepts key auth. Disable password fallback so a missing
    // or unregistered key fails fast instead of prompting for a password that cannot work.
    sshParams.push('-o', 'PreferredAuthentications=publickey', '-o', 'PasswordAuthentication=no');
    if (AI_AGENT != null) {
      // ssh asks its questions (unknown host key, key passphrase) on the terminal, whatever its stdio: make it fail instead
      sshParams.push('-o', 'BatchMode=yes');
    }
    // -t: force PTY allocation (SSH skips it by default because appId is passed as a command for gateway routing)
    if (command == null) {
      sshParams.push('-t');
    }
    if (identityFile != null) {
      // -i adds the key to the ones ssh may offer, but doesn't guarantee it's the one used
      sshParams.push('-i', identityFile);
      // IdentitiesOnly forces ssh to only offer this key, ignoring agent/default ones
      sshParams.push('-o', 'IdentitiesOnly=yes');
    }
    sshParams.push(config.get('SSH_GATEWAY'), sshTarget);

    // Interactive session mode (spawn SSH with inherited stdio)
    if (command == null) {
      return new Promise((resolve, reject) => {
        const sshProcess = spawn('ssh', sshParams, { stdio: 'inherit' });
        sshProcess.on('exit', (exitCode) => {
          // An AI agent relies on the exit code to know that ssh failed instead of asking a question
          if (AI_AGENT != null) {
            process.exitCode = exitCode ?? 1;
          }
          resolve();
        });
        sshProcess.on('error', reject);
      });
    }

    // Single command mode (piped stdio, gateway noise filtered out)
    const sshProcess = spawn('ssh', sshParams, { stdio: 'pipe' });
    const result = await runSshCommand({ sshProcess, command, appHome });

    // process.exitCode instead of process.exit() (or throwing, which ends in one) lets piped output flush before exiting
    if (result.status === 'session-failed') {
      const { sshOutput } = result;
      Logger.error(`SSH session ended before the command could run${sshOutput ? `:\n${sshOutput}` : ''}`);
      process.exitCode = result.exitCode || 1;
      return;
    }

    process.exitCode = result.exitCode;
  },
});

/**
 * Pick the instance the caller asked for, by ID, by number, or `any`, or nothing when none match.
 *
 * Numbers are not unique: while a deployment rolls, the instance going away and the one coming up
 * carry the same number. `UP` ones are preferred among them, the most recent first, and `any` prefers
 * an `UP` one over the lowest number. Build VMs are also numbered 0, so a number never picks them,
 * and `any` only falls back to them when no other instance is running.
 *
 * @param {Array<Instance>} sortedInstances - build VMs last, then sorted by instance number, most recent first
 * @param {string | number | 'any'} wanted - an instance ID, an instance number or `any`
 * @returns {Instance | null}
 */
function selectInstance(sortedInstances, wanted) {
  const runtimeInstances = sortedInstances.filter((i) => !i.isBuildVm);
  if (wanted === 'any') {
    return getReadiestInstance(runtimeInstances) ?? getReadiestInstance(sortedInstances);
  }
  if (typeof wanted === 'number') {
    return getReadiestInstance(runtimeInstances.filter((i) => i.instanceNumber === wanted));
  }
  return sortedInstances.find((i) => i.id === wanted) ?? null;
}

/**
 * The first serving instance, or the first one when none is serving.
 * @param {Array<Instance>} sortedInstances - sorted by instance number, then most recent first
 * @returns {Instance | null}
 */
function getReadiestInstance(sortedInstances) {
  return sortedInstances.find((i) => i.state === 'UP') ?? sortedInstances[0] ?? null;
}

/**
 * One line per instance, to help the caller pick one with `--instance`.
 * @param {Array<Instance>} instances
 * @returns {string}
 */
function formatInstances(instances) {
  const lines = instances.map((i) => `  - ${i.isBuildVm ? 'build' : (i.instanceNumber ?? '?')} ${i.id} (${i.state})`);
  return styleText('grey', lines.join('\n'));
}
