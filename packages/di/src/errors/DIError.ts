/* eslint-disable @typescript-eslint/no-useless-constructor */
import { AbstractPlatformError } from '@xdk/core';
import type { PlatformErrorCode, ErrorMetadata } from '@xdk/core';

/**
 * Thrown when dependency resolution encounters cycle, missing provider, or registration fault.
 */
export class DIError extends AbstractPlatformError {
  public readonly code: PlatformErrorCode = 'DEPENDENCY_RESOLUTION_CYCLE';

  /**
   * Instantiates a DI Error.
   *
   * @param message - Diagnostic message regarding the failure.
   * @param metadata - Context including token names or resolution paths.
   */
  constructor(message: string, metadata?: ErrorMetadata) {
    super(message, metadata);
  }
}
