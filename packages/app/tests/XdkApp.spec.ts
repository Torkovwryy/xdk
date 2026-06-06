import { describe, it, expect, vi } from 'vitest';
import { XdkApp } from '../src/core/XdkApp';
import { AppTokens } from '../src/tokens/AppTokens';
import { ConfigError } from '@xdk/config';

describe('XdkApp Facade', () => {
  const schema = {
    PORT: { type: 'number', required: true } as const,
  };

  it('should successfully bootstrap and register core dependencies', () => {
    // Silence stdout for clean test runs
    const stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const app = new XdkApp({
      name: 'TestApp',
      configSchema: schema,
      envSource: { PORT: '3000' },
    });

    expect(app.logger).toBeDefined();
    expect(app.config.get('PORT')).toBe(3000);

    // Verify DI registration
    const resolvedLogger = app.container.resolve(AppTokens.Logger);
    const resolvedConfig = app.container.resolve(AppTokens.Config);

    expect(resolvedLogger).toBe(app.logger);
    expect(resolvedConfig).toBe(app.config);

    stdoutSpy.mockRestore();
  });

  it('should fail fast if environment schema is violated', () => {
    expect(() => {
      new XdkApp({
        name: 'FailingApp',
        configSchema: schema,
        envSource: {}, // Missing required PORT
      });
    }).toThrow(ConfigError);
  });
});
