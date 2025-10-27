import { CommonRedisOptions, RedisOptions } from 'ioredis';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import redisConfig from '../source/redis.config';
import { REDIS_NAME } from '../constants';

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
