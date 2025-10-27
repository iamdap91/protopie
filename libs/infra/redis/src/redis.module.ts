import { Module } from '@nestjs/common';

import { REDIS_NAME, RedisConfigService } from '@libs/shared/config';
import Redis from 'ioredis';

import { REDIS_TOKEN } from './token';

@Module({
  providers: [
    {
      provide: REDIS_TOKEN,
      inject: [RedisConfigService],
      useFactory: (config: RedisConfigService) => {
        return new Redis(config.getConfig(REDIS_NAME.PROTOPIE));
      },
    },
  ],
})
export class RedisModule {}
