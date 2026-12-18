import { z } from 'zod';
import { defineArgument } from '../../lib/define-argument.js';

export const materiaTsIdOrNameArg = defineArgument({
  schema: z.string(),
  description: 'Add-on/Real ID (or name, if unambiguous) of a Materia TS add-on',
  placeholder: 'ts-id|addon-id|addon-name',
});
