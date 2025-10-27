import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RedisModule } from '@libs/infra/redis';
import { AppConfigModule, PostgresConfigService } from '@libs/shared/config';

@Module({
  imports: [
    AppConfigModule,
    RedisModule,
    TypeOrmModule.forRootAsync({
      inject: [PostgresConfigService],
      useFactory: (config: PostgresConfigService) => config.getConfig(),
    }),
  ],
})
export class CoreModule {}
