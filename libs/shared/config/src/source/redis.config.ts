import { registerAs } from '@nestjs/config';

import { RedisOptions } from 'ioredis';

export default registerAs<RedisOptions>('REDIS', () => {
  const { env } = process;

  return {
    host: env.REDIS_HOST,
    port: parseInt(env.REDIS_PORT),
    db: parseInt(env.REDIS_DB) || 0,
  };
});
