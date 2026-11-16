import { registerAs } from '@nestjs/config';

export interface AppConfig {
  messagePrefix: string;
}

export const appConfig = registerAs(
  'app',
  (): AppConfig => ({
    messagePrefix: process.env.APP_MESSAGE_PREFIX ?? 'Hello ',
  }),
);

// Is there any runtime config required for the module?

// If yes, dynamic module.
// If no, static module.
