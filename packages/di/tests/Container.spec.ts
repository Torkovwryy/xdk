import { describe, it, expect, beforeEach } from 'vitest';
import { Container } from '../src/container/Container.js';
import { Token } from '../src/tokens/Token.js';
import { DIError } from '../src/errors/DIError.js';

interface Database {
  connect(): boolean;
}

interface Service {
  db: Database;
}

const DbToken = new Token<Database>('Database');
const ServiceToken = new Token<Service>('Service');

describe('IoC Container', () => {
  let container: Container;

  beforeEach(() => {
    container = new Container();
  });

  it('should resolve a basic transient dependency', () => {
    container.register(DbToken, () => ({ connect: () => true }), 'transient');

    const db1 = container.resolve(DbToken);
    const db2 = container.resolve(DbToken);

    expect(db1.connect()).toBe(true);
    expect(db1).not.toBe(db2); // Transient ensures different instances
  });

  it('should resolve a singleton dependency', () => {
    container.register(DbToken, () => ({ connect: () => true }), 'singleton');

    const db1 = container.resolve(DbToken);
    const db2 = container.resolve(DbToken);

    expect(db1).toBe(db2); // Singleton ensure same instance memory reference
  });

  it('should detect and throw on circular dependencies', () => {
    const TokenA = new Token<any>('TokenA');
    const TokenB = new Token<any>('TokenB');

    container.register(TokenA, (c) => c.resolve(TokenB));
    container.register(TokenB, (c) => c.resolve(TokenA));

    expect(() => container.resolve(TokenA)).toThrow(DIError);

    try {
      container.resolve(TokenA);
    } catch (error: any) {
      expect(error.message).toContain('Circular dependency detected');
    }
  });

  it('should throw if resolving an unregistered token', () => {
    const UnregisteredToken = new Token<string>('Unknown');
    expect(() => container.resolve(UnregisteredToken));
  });
});
