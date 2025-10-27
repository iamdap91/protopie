import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import {
  CommonConfigService,
  PostgresConfigService,
  RedisConfigService,
} from './service';
import commonConfig from './source/common.config';
import postgresConfig from './source/postgres.config';
import redisConfig from './source/redis.config';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      load: [redisConfig, commonConfig, postgresConfig],
      isGlobal: true,
    }),
  ],
  providers: [CommonConfigService, RedisConfigService, PostgresConfigService],
  exports: [CommonConfigService, RedisConfigService, PostgresConfigService],
})
export class AppConfigModule {}
