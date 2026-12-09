/**
 * @typedef {Object} ZodSchemaLike
 * @property {{ type?: string, innerType?: ZodSchemaLike, defaultValue?: unknown, typeName?: string, in?: ZodSchemaLike, out?: ZodSchemaLike, options?: ZodSchemaLike[] }} [_def]
 * @property {string[]} [options]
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
 * Extracts enum values from a Zod schema.
 * Handles wrapped schemas (default, optional, nullable, pipe).
 * @param {ZodSchemaLike} schema
 * @returns {string[] | null}
 */
export function getEnumValues(schema) {
  /** @type {ZodSchemaLike | undefined} */
  let current = schema;
  while (current) {
    const schemaType = current._def?.type;
    if (schemaType === 'enum') {
      return current.options ?? null;
    }
    if (schemaType === 'default' || schemaType === 'optional' || schemaType === 'nullable') {
      current = current._def?.innerType;
      continue;
    }
    if (schemaType === 'pipe') {
      current = current._def?.in;
      continue;
    }
    break;
  }
  return null;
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
