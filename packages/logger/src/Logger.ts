import { AbstractPlatformError } from '@xdk/core';

/**
 * Standardized RFC 5424 logging severity levels.
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

/**
 * The structured payload emitted by the logger.
 */
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  context: string;
  message: string;
  metadata?: Record<string, unknown>;
  error?: Record<string, unknown>;
}

/**
 * A highly performant, structured JSON logger designed for production telemetry.
 */
export class Logger {
  private readonly context: string;

  /**
   * Instantiates a contextualized logger.
   *
   * @param context - The domain or module name requesting the logger (e.g., 'Database', 'AuthAPI').
   */
  constructor(context: string) {
    this.context = context;
  }

  /**
   * Internal mechanism to serialize and dispatch the log entry.
   */
  private dispatch(
    level: LogLevel,
    message: string,
    metadata?: Record<string, unknown>,
    error?: unknown,
  ): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      message,
    };

    if (metadata) {
      entry.metadata = metadata;
    }

    if (error) {
      entry.error = this.serializeError(error);
    }

    const payload = JSON.stringify(entry);

    if (level === 'error' || level === 'fatal') {
      process.stderr.write(`${payload}\n`);
    } else {
      process.stdout.write(`${payload}\n`);
    }
  }

  /**
   * Safely serializes an unknown error entity, supporting XDK AbstractPlatformError contracts.
   */
  private serializeError(error: unknown): Record<string, unknown> {
    if (error instanceof AbstractPlatformError) {
      return {
        type: 'AbstractPlatformError',
        name: error.name,
        code: error.code,
        message: error.message,
        metadata: error.metadata,
        stack: error.stack,
      };
    }

    if (error instanceof Error) {
      return {
        type: 'NativeError',
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }

    return {
      type: 'UnknownError',
      payload: error,
    };
  }

  public info(message: string, metadata?: Record<string, unknown>): void {
    this.dispatch('info', message, metadata);
  }

  public warn(message: string, metadata?: Record<string, unknown>): void {
    this.dispatch('warn', message, metadata);
  }

  public error(message: string, error?: unknown, metadata?: Record<string, unknown>): void {
    this.dispatch('error', message, metadata, error);
  }
}
