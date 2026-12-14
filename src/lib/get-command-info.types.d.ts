export interface ZodSchemaLike {
  _def?: {
    type?: string;
    innerType?: ZodSchemaLike;
    defaultValue?: unknown;
  };
}

/** What an argument and an option have in common. */
export interface ValueInfo {
  description: string;
  /** Type of the value to pass. A `boolean` option is a flag, without any value. */
  type: 'boolean' | 'number' | 'string';
  required: boolean;
  /** Default value, or null */
  default: unknown;
  /** Accepted values if they are a closed list, or null */
  enumValues: string[] | null;
}

export interface ArgumentInfo extends ValueInfo {
  /** The argument placeholder name */
  name: string;
}

export interface OptionInfo extends ValueInfo {
  /** The option name (without dashes) */
  name: string;
  /** Aliases with dashes (short first, then name, then other long aliases) */
  aliases: string[];
  /** Placeholder, or null for booleans */
  placeholder: string | null;
  /** Whether the option can be repeated to pass several values */
  multiple: boolean;
  /** `true`, why the option is deprecated, or null */
  deprecated: true | string | null;
  /** Feature flag hiding the option, or null */
  experimental: string | null;
}

export interface CommandInfo {
  /** The usage line string */
  usage: string;
  /** Sorted by position, or null if no arguments */
  args: ArgumentInfo[] | null;
  /** Sorted by required first, then alphabetically, or null if no options */
  options: OptionInfo[] | null;
}
