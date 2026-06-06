import { DIError } from '../errors/DIError.js';
import type { Token } from '../tokens/Token.js';

/**
 * Defines the lifecycle of a resolved dependency.
 */
export type InjectionScope = 'singleton' | 'transient';

/**
 * Factory contract representing how a dependency is built.
 */
export type Factory<T> = (container: Container) => T;

interface Provider<T> {
  factory: Factory<T>;
  scope: InjectionScope;
  instance?: T;
}

/**
 * High-performance Inversion of Control (IoC) Container.
 */
export class Container {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  private readonly providers = new Map<Token<any>, Provider<any>>();
  private readonly resolutionStack = new Set<Token<any>>();
  /* eslint-enable @typescript-eslint/no-explicit-any */

  /**
   * Registers a factory bound to a specific token.
   *
   * @param token - The unique identifier for the dependency.
   * @param factory - The function responsible to instantiating the dependency.
   * @param scope - The lifecycle scope (default is 'singleton').
   * @throws {DIError} If the token is already registered.
   */
  public register<T>(
    token: Token<T>,
    factory: Factory<T>,
    scope: InjectionScope = 'singleton',
  ): void {
    if (this.providers.has(token)) {
      throw new DIError(`Token [${token.description}] is already registered in the container.`);
    }

    this.providers.set(token, { factory, scope });
  }

  /**
   * Resolves a dependency by its token.
   *
   * @param token - The unique identifier to resolve.
   * @returns The fully constructed instance of the dependency.
   * @throws {DIError}If the token is unregistered or a circular dependency is detected.
   */
  public resolve<T>(token: Token<T>): T {
    const provider = this.providers.get(token);

    if (!provider) {
      throw new DIError(`No provider registered for token [${token.description}].`);
    }

    if (provider.scope === 'singleton' && provider.instance !== undefined) {
      return provider.instance as T;
    }

    if (this.resolutionStack.has(token)) {
      const cyclePath = Array.from(this.resolutionStack)
        .map((t) => t.description)
        .join(' -> ');
      this.resolutionStack.clear();
      throw new DIError(`Circular dependency detected: ${cyclePath} -> ${token.description}`, {
        cycle: cyclePath,
      });
    }

    this.resolutionStack.add(token);

    try {
      /* eslint-disable @typescript-eslint/no-unsafe-assignment */
      const instance = provider.factory(this);

      if (provider.scope === 'singleton') {
        provider.instance = instance;
      }
      /* eslint-enable @typescript-eslint/no-unsafe-assignment */

      return instance as T;
    } finally {
      this.resolutionStack.delete(token);
    }
  }
}
