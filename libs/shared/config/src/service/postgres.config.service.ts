import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

import postgresConfig from '../source/postgres.config';
import redisConfig from '../source/redis.config';

@Injectable()
export class PostgresConfigService {
  constructor(
    @Inject(postgresConfig.KEY)
    private readonly config: ConfigType<typeof postgresConfig>,
    @Inject(redisConfig.KEY)
    private readonly redisConf: ConfigType<typeof redisConfig>,
  ) {}

  getConfig(): TypeOrmModuleOptions {
    return {
      ...this.config,
      entities: ['./dist/**/*.entity.js', './libs/**/*.entity.js'],
      namingStrategy: new SnakeNamingStrategy(),
      cache: {
        type: 'ioredis',
        options: {
          ...this.redisConf,
        },
      },
    };
  }
}
