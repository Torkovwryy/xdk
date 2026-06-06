import { describe, it, expect } from 'vitest';
import { ConfigService } from '../src/services/ConfigService.js';
import { ConfigError } from '../src/errors/ConfigError.js';

const schema = {
  PORT: { type: 'number', required: true } as const,
  HOST: { type: 'string', default: 'localhost' } as const,
  ENABLE_CACHE: { type: 'boolean', required: false } as const,
};

describe('ConfigService', () => {
  it('should parse and coerce valid configuration', () => {
    const source = { PORT: '8080', ENABLE_CACHE: 'true' };
    const config = new ConfigService(schema, source);

    expect(config.get('PORT')).toBe(8080);
    expect(config.get('HOST')).toBe('localhost');
    expect(config.get('ENABLE_CACHE')).toBe(true);
  });

  it('should throw ConfigError if required fields are missing', () => {
    const source = { HOST: '127.0.0.1' };

    expect(() => new ConfigService(schema, source));

    try {
      new ConfigService(schema, source);
    } catch (error: any) {
      expect(error.code).toBe('CONFIGURATION_VALIDATION_FAILED');
      expect(error.metadata.missingKeys).toContain('PORT');
    }
  });

  it('should throw Config if coercion fails', () => {
    const source = { PORT: 'invalid_number' };

    try {
      new ConfigService(schema, source);
    } catch (error: any) {
      expect(error.metadata.invalidTypes).toHaveProperty('PORT');
    }
  });

  it('should parse boolean false values', () => {
    const config = new ConfigService(
      {
        ENABLE_CACHE: { type: 'boolean', required: true } as const,
      },
      {
        ENABLE_CACHE: 'false',
      },
    );

    expect(config.get('ENABLE_CACHE')).toBe(false);
  });

  it('should reject invalid boolean values', () => {
    expect(() => {
      new ConfigService(
        {
          ENABLE_CACHE: { type: 'boolean', required: true } as const,
        },
        {
          ENABLE_CACHE: 'not-a-boolean',
        },
      );
    }).toThrow(ConfigError);
  });
});
