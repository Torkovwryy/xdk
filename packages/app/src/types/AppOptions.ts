import type { ConfigSchema } from '@xdk/config';

/**
 * Configuration options required to bootstrap an XDK Application.
 */
export interface AppOptions<T extends ConfigSchema> {
  /**
   * The name of the application or microservice (used for logging context).
   */
  name: string;

  /**
   * The strict schema for environment variable parsing.
   */
  configSchema: T;

  /**
   * Raw environment variables dictionary (defaults to process.env in Node environments).
   */
  envSource?: Record<string, string | undefined>;
}
