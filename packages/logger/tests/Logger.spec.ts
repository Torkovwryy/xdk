import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Logger } from '../src/core/Logger.js';
import { AbstractPlatformError } from '@xdk/core';

class DummyError extends AbstractPlatformError {
  public readonly code = 'LOGGER_TRANSPORT_FAILURE';
}

describe('Logger', () => {
  let stdoutSpy: ReturnType<typeof vi.spyOn>;
  let stderrSpy: ReturnType<typeof vi.spyOn>;
  let logger: Logger;

  beforeEach(() => {
    stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    logger = new Logger('TestContext');
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should emit a valid JSON payload to stdout on info level', () => {
    logger.info('System startup', { port: 3000 });

    expect(stdoutSpy).toHaveBeenCalledTimes(1);
    const output = JSON.parse(stdoutSpy.mock.calls[0][0] as string);

    expect(output.level).toBe('info');
    expect(output.context).toBe('TestContext');
    expect(output.metadata.port).toBe(3000);
    expect(output.timestamp).toBeDefined();
  });

  it('should serialize native errors to stderr', () => {
    logger.error('Failed request', new Error('Network timeout'));

    expect(stderrSpy).toHaveBeenCalledTimes(1);
    const output = JSON.parse(stderrSpy.mock.calls[0][0] as string);

    expect(output.level).toBe('error');
    expect(output.error.type).toBe('NativeError');
    expect(output.error.message).toBe('Network timeout');
  });

  it('should appropriately serialize XDK AbstractPlatformError', () => {
    const customError = new DummyError('Critical failure', { retry: false });
    logger.error('Subsystem failed', customError);

    const output = JSON.parse(stderrSpy.mock.calls[0][0] as string);

    expect(output.error.type).toBe('AbstractPlatformError');
    expect(output.error.code).toBe('LOGGER_TRANSPORT_FAILURE');
    expect(output.error.metadata.retry).toBe(false);
  });
});
