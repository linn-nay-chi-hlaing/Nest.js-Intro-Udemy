import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const typeOrmConfig = registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_DATABASE || 'tasks',

    // synchronize: process.env.DB_SYNCHRONIZE, => good for only developement environment since it is dangerous for production and testing because it will not only add new columns. If you make some changes, even accidental, to your entities, it will remove tables and columns. This should only be used locally on your computer for development purposes. Synchronize means automatically create tables based on entities.
    synchronize: Boolean(process.env.DB_SYNC ?? false),
  }),
);

// TypeOrmModuleOptions is the type of the setting.

// When you use synchronize, TypeORM will automatically not only create tables and columns but also drop tables and columns if you make changes to your entities. We can't notice the changes of synchronize. We can't recover the loss of data .That's why it is dangerous for production and testing environment. Instead of synchronize, we can use migrations to manage database schema changes in a more controlled way. A proper migration has a way to roll back changes if something goes wrong, and it allows you to track changes to your database schema over time.
