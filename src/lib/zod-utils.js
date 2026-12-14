/**
 * @typedef {Object} ZodSchemaLike
 * @property {{ type?: string, innerType?: ZodSchemaLike, defaultValue?: unknown, typeName?: string, in?: ZodSchemaLike, out?: ZodSchemaLike, options?: ZodSchemaLike[] }} [_def]
 * @property {string[]} [options]
 * @property {(value: unknown) => { success: boolean }} [safeParse]
 */

/**
 * Checks if a Zod schema is a boolean.
 * Handles wrapped schemas (default, optional, nullable).
 * @param {ZodSchemaLike} schema
 * @returns {boolean}
 */
export function isBoolean(schema) {
  const schemaType = schema._def?.type;
  if (schemaType === 'boolean') {
    return true;
  }
  if (schemaType === 'default' || schemaType === 'optional' || schemaType === 'nullable') {
    const innerType = schema._def?.innerType;
    if (innerType) {
      return isBoolean(innerType);
    }
  }
  return false;
}

/**
 * Checks if a Zod schema is required (no default, not optional, not nullable).
 * @param {ZodSchemaLike} schema
 * @returns {boolean}
 */
export function isRequired(schema) {
  const schemaType = schema._def?.type;
  if (schemaType === 'default' || schemaType === 'optional' || schemaType === 'nullable') {
    return false;
  }
  // For pipe schemas (created by .transform()), check the input schema
  if (schemaType === 'pipe') {
    const inputSchema = schema._def?.in;
    if (inputSchema) {
      return isRequired(inputSchema);
    }
  }
  return true;
}

/**
 * Extracts the values a Zod schema accepts, when they are a closed list.
 * Handles wrapped schemas (default, optional, nullable, pipe).
 * @param {ZodSchemaLike} schema
 * @returns {string[] | null}
 */
export function getEnumValues(schema) {
  const schemaType = schema._def?.type;
  if (schemaType === 'enum') {
    return schema.options ?? null;
  }
  if (schemaType === 'default' || schemaType === 'optional' || schemaType === 'nullable') {
    return schema._def?.innerType != null ? getEnumValues(schema._def.innerType) : null;
  }
  if (schemaType === 'pipe') {
    const { in: input, out: output } = schema._def ?? {};
    const inputValues = input != null ? getEnumValues(input) : null;
    if (inputValues != null) {
      return inputValues;
    }
    // This enum checks the value once it is transformed (`z.string().transform(…).pipe(z.enum(…))`):
    // its values are the ones to type only if the whole schema accepts them.
    // This runs at startup for every option: a transform before an enum must be synchronous and never throw.
    const outputValues = output != null ? getEnumValues(output) : null;
    return outputValues?.every((value) => schema.safeParse?.(value).success) ? outputValues : null;
  }
  return null;
}

/**
 * Checks if a Zod schema accepts several values: an option that can be repeated gets a string or an array of strings.
 * @param {ZodSchemaLike} schema
 * @returns {boolean}
 */
export function acceptsMultipleValues(schema) {
  const members = unwrapSchema(schema)._def?.options ?? [];
  return members.some((member) => member._def?.type === 'array');
}

/**
 * Unwraps optional/nullable/default/pipe wrappers to get the inner schema.
 * @param {ZodSchemaLike} schema
 * @returns {ZodSchemaLike}
 */
export function unwrapSchema(schema) {
  /** @type {ZodSchemaLike | undefined} */
  let current = schema;
  while (current) {
    const schemaType = current._def?.type;
    if (schemaType === 'optional' || schemaType === 'nullable' || schemaType === 'default') {
      current = current._def?.innerType;
      continue;
    }
    if (schemaType === 'pipe') {
      current = current._def?.in;
      continue;
    }
    break;
  }
  return /** @type {ZodSchemaLike} */ (current);
}

/**
 * Extracts the default value from a Zod schema.
 * Handles wrapped schemas (optional, nullable, pipe).
 * @param {ZodSchemaLike} schema
 * @returns {unknown}
 */
export function getDefault(schema) {
  /** @type {ZodSchemaLike | undefined} */
  let current = schema;
  while (current) {
    const schemaType = current._def?.type;
    if (schemaType === 'default') {
      return current._def?.defaultValue;
    }
    if (schemaType === 'optional' || schemaType === 'nullable') {
      current = current._def?.innerType;
      continue;
    }
    // For pipe schemas (created by .transform()), check the input schema
    if (schemaType === 'pipe') {
      current = current._def?.in;
      continue;
    }
    break;
  }
  return undefined;
}
