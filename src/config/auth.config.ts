import { registerAs } from '@nestjs/config';
import { SignOptions } from 'jsonwebtoken';

export interface AuthConfig {
  jwt: {
    secret: string;
    expiresIn: SignOptions['expiresIn'];
  };
}

export const authConfig = registerAs(
  'auth',
  (): AuthConfig => ({
    jwt: {
      secret: process.env.JWT_TOKEN as string,
      expiresIn: (process.env.JWT_EXPIRES_IN ??
        '60m') as SignOptions['expiresIn'],
    },
  }),
);
