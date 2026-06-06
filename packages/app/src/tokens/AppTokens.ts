import { Token } from '@xdk/di';
import type { Logger } from '@xdk/logger';
import type { ConfigService } from '@xdk/config';

/**
 * Core dependency injection tokens provided out-of-the-box by the XDK Application.
 */
export const AppTokens = {
  Logger: new Token<Logger>('XdkLogger'),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Config: new Token<ConfigService<any>>('XdkConfigService'),
};
