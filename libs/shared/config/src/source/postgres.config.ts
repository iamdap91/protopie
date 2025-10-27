import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs<TypeOrmModuleOptions>('DATABASE', () => {
  const {
    env: {
      POSTGRES_HOST,
      POSTGRES_PORT,
      POSTGRES_USER,
      POSTGRES_PASSWORD,
      POSTGRES_DATABASE,
    },
  } = process;

  return {
    type: 'postgres',
    host: POSTGRES_HOST || 'localhost',
    port: Number(POSTGRES_PORT) || 5432,
    username: POSTGRES_USER || 'postgres',
    password: POSTGRES_PASSWORD || 'admin_pwd',
    database: POSTGRES_DATABASE || 'willog',
    // synchronize: false,
    // entities: ['@libs/infra/postgres/**/*.entity{.ts,.js}'],
  };
});
