/* eslint-disable @typescript-eslint/no-useless-constructor */
import { AbstractPlatformError } from '@xdk/core';
import type { PlatformErrorCode, ErrorMetadata } from '@xdk/core';

/**
 * Thrown when environment variables fails schema validation.
 */
export class ConfigError extends AbstractPlatformError {
  public readonly code: PlatformErrorCode = 'CONFIGURATION_VALIDATION_FAILED';

  /**
   * Instantiates a Configuration Error.
   *
   * @param message - Diagnostic message regarding the validation failure.
   * @param metadata - Context about which keys failed.
   */
  constructor(message: string, metadata?: ErrorMetadata) {
    super(message, metadata);
  }
}
