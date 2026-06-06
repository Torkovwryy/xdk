import { Container } from '@xdk/di';
import { Logger } from '@xdk/logger';
import { ConfigService } from '@xdk/config';
import type { ConfigSchema } from '@xdk/config';
import type { AppOptions } from '../types/AppOptions.js';
import { AppTokens } from '../tokens/AppTokens.js';

/**
 * The orchestrator and entry point for any application built on top of the XDK.
 */
export class XdkApp<T extends ConfigSchema> {
  public readonly container: Container;
  public readonly logger: Logger;
  public readonly config: ConfigService<T>;

  private readonly name: string;
  private isShuttingDown = false;

  /**
   * Bootstraps the application, validating configurations and wiring the IoC container.
   *
   * @param options - Bootstrap configurations including schema and context name.
   */
  constructor(options: AppOptions<T>) {
    this.name = options.name;
    this.container = new Container();

    // Initialize Logger
    this.logger = new Logger(this.name);
    this.container.register(AppTokens.Logger, () => this.logger, 'singleton');

    // Initialize Config
    // Fallback to process.env if available (Node.js/Bun), otherwise expects explicit injection (Edge)
    const source = options.envSource ?? (typeof process !== 'undefined' ? process.env : {});
    this.config = new ConfigService<T>(options.configSchema, source);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    this.container.register(AppTokens.Config, () => this.config, 'singleton');

    this.registerProcessHooks();
    this.logger.info('XDK Application bootstrapped successfully');
  }

  /**
   * Hooks into OS signals to perform graceful shutdown procedures.
   * Fails gracefully in environments where `process` is undefined (e.g., Cloudflare Workers).
   */
  private registerProcessHooks(): void {
    if (typeof process === 'undefined' || typeof process.on !== 'function') {
      return; // Not a Node/Bun environment, skip process hooks
    }

    const shutdownHandler = (signal: string): void => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;
      this.logger.info(`Received ${signal}, initiating graceful shutdown`);

      // In the future, we will resolve lifecycle hooks here to drain databases and buffers

      process.exit(0);
    };

    process.on('SIGINT', () => {
      shutdownHandler('SIGINT');
    });
    process.on('SIGTERM', () => {
      shutdownHandler('SIGTERM');
    });
  }
}
