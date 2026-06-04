import { describe, it, expect } from 'vitest';
import { AbstractPlatformError } from '../src/errors/AbstractPlatformError.js';

class MockError extends AbstractPlatformError {
  public readonly code = 'INTERNAL_INVARIANT_VIOLATION';
}

describe('AbstractPlatformError', () => {
  it('should instantiate correctly with inherited Error properties', () => {
    const error = new MockError('Something went wrong');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AbstractPlatformError);
    expect(error.name).toBe('MockError');
    expect(error.message).toBe('Something went wrong');
    expect(error.code).toBe('INTERNAL_INVARIANT_VIOLATION');
  });

  it('should assign a valid ISO timestamp upon instantiation', () => {
    const error = new MockError('Time check');
    const parsedDate = Date.parse(error.timestamp);

    expect(Number.isNaN(parsedDate)).toBe(false);
  });

  it('should optionally accept and expose metadata', () => {
    const error = new MockError('Metadata check', { userId: 123, active: true });

    expect(error.metadata).toBeDefined();
    expect(error.metadata?.userId).toBe(123);
  });

  it('should capture stack trace accurately', () => {
    const error = new MockError('Stack check');

    expect(error.stack).toBeDefined();
    expect(error.stack).toContain('MockError');
  });
});
