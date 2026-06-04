/**
 * Global technical error codes for the entire platform ecosystem.
 * Must be checked in catch blocks to guarantee deterministic error handling.
 */
export type PlatformErrorCode =
  | 'CONFIGURATION_VALIDATION_FAILED'
  | 'DEPENDENCY_RESOLUTION_CYCLE'
  | 'LOGGER_TRANSPORT_FAILURE'
  | 'PLUGIN_LIFECYCLE_TIMEOUT'
  | 'INTERNAL_INVARIANT_VIOLATION';

/**
 * Metadata contract for structuring internal system diagnostics.
 */
export type ErrorMetadata = Record<string, unknown>;

/**
 * Base abstract error for all modules within the library ecosystem.
 * Enforces cross-runtime stack trace captures and explicit error codes.
 */
export abstract class AbstractPlatformError extends Error {
  /**
   * The distinct categorical code defining the subsystem failure.
   */
  public abstract readonly code: PlatformErrorCode;

  /**
   * ISO 8601 timestamp representing exactly when the error occurred.
   */
  public readonly timestamp: string;

  /**
   * Contextual metadata injected at the point of failure.
   */
  public readonly metadata: ErrorMetadata | undefined;

  /**
   * Creates an instance of AbstractPlatformError.
   *
   * @param message - Human-readable English diagnostic message.
   * @param metadata - Additional contextual data for logging and debugging.
   */
  constructor(message: string, metadata?: ErrorMetadata) {
    super(message);
    this.name = this.constructor.name;
    this.timestamp = new Date().toISOString();
    this.metadata = metadata;

    // V8 specific stack trace capture for Node/Bun/Edge contexts that support it
    const captureStackTrace = Reflect.get(Error, 'captureStackTrace');

    if (typeof captureStackTrace === 'function') {
      captureStackTrace(this, this.constructor);
    }
  }
}
