import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';

import { CommonRedisOptions, RedisOptions } from 'ioredis';

import { REDIS_NAME } from '../constants';
import redisConfig from '../source/redis.config';

@Injectable()
export class RedisConfigService {
  constructor(
    @Inject(redisConfig.KEY)
    private readonly config: ConfigType<typeof redisConfig>,
  ) {}

  getCommonConfig(): CommonRedisOptions {
    return this.config;
  }

  getConfig(name: REDIS_NAME): RedisOptions {
    return {
      name,
      ...this.config,
    };
  }
}
