import { z } from 'zod';
import { defineArgument } from '../../lib/define-argument.js';
import { defineCommand } from '../../lib/define-command.js';
import { humanJsonOutputFormatOption } from '../global.options.js';

export const helpCommand = defineCommand({
  description: 'Display help about the Clever Cloud CLI',
  since: '0.1.0',
  options: {
    format: humanJsonOutputFormatOption,
  },
  args: [
    defineArgument({
      schema: z.string().optional(),
      description: 'Command to get the help of, followed by its subcommands if any (e.g. env set)',
      placeholder: 'command',
    }),
  ],
});
