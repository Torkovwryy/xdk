/**
 * A highly typed identifier used to register and resolve dependencies in the IoC Container.
 */

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export class Token<T> {
  /**
   * Instantiates a unique injection token.
   *
   * @param description - Human-readable name for debugging purposes.
   */
  constructor(public readonly description: string) {}
}
