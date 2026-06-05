import { ConfigError } from '../errors/ConfigError.js';

type ConfigValue<T extends ConfigType> = T extends 'string'
  ? string
  : T extends 'number'
    ? number
    : T extends 'boolean'
      ? boolean
      : never;

/**
 * Supported types coercion.
 */
export type ConfigType = 'string' | 'number' | 'boolean';

/**
 * Definition of a single configuration variable.
 */
export interface ConfigFieldOptions {
  type: ConfigType;
  required?: boolean;
  default?: string | number | boolean;
}

/**
 * Schema directory mapped by environment  variable names.
 */
export type ConfigSchema = Record<string, ConfigFieldOptions>;
/**
 * A highly typed, zero-dependency environment variable parser.
 * Designed to be runtime-agnostic (Node.js, Bun, WinterCG Edge).
 */
export class ConfigService<T extends ConfigSchema> {
  private readonly parsedConfig: Record<string, unknown> = {};

  /**
   * Instantiates the ConfigService and immediately validates the payload.
   *
   * @param schema - The expected configuration schema.
   * @param source - The raw environment dictionary (e.g., process.env or Edge env binding).
   * @throws {ConfigError} If required keys are missing or type coercion fails.
   */
  constructor(schema: T, source: Record<string, string | undefined>) {
    this.validateAndParse(schema, source);
  }

  /**
   * Internal mechanism to iterate, coerce, and validate the schema against the source.
   */
  private validateAndParse(schema: T, source: Record<string, string | undefined>): void {
    const missingKeys: string[] = [];
    const invalidTypes: Record<string, string> = {};

    for (const [key, options] of Object.entries(schema)) {
      const rawValue = source[key];

      if (rawValue === undefined || rawValue === '') {
        if (options.required) {
          missingKeys.push(key);
          continue;
        }

        if (options.default !== undefined) {
          this.parsedConfig[key] = options.default;
          continue;
        }

        this.parsedConfig[key] = undefined;
        continue;
      }

      try {
        this.parsedConfig[key] = this.coerceValue(rawValue, options.type);
      } catch {
        invalidTypes[key] = `Expected ${options.type}, received invalid format`;
      }
    }

    if (missingKeys.length > 0 || Object.keys(invalidTypes).length > 0) {
      throw new ConfigError('Configuration schema validation failed', {
        missingKeys,
        invalidTypes,
      });
    }
  }

  /**
   * Casts string values to native primitives.
   */
  private coerceValue(value: string, type: ConfigType): string | number | boolean {
    if (type === 'string') return value;

    if (type === 'number') {
      const parsed = Number(value);
      if (Number.isNaN(parsed)) throw new Error('NaN');
      return parsed;
    }

    const normalized = value.toLowerCase().trim();

    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;

    throw new Error('InvalidBoolean');
  }

  /**
   * Retrieves a typed configuration value.
   *
   * @param key - The schema key to retrieve.
   * @returns The parsed and typed value.
   */
  public get<K extends keyof T>(key: K): ConfigValue<T[K]['type']> {
    return this.parsedConfig[key as string] as ConfigValue<T[K]['type']>;
  }
}
