import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';
import { QUEUE_NAME, RedisConfigService } from '@libs/shared/config';

import { RemoveUserConsumer } from './service';

@Module({
  imports: [
    UserPostgresModule,
    BullModule.registerQueueAsync({
      name: QUEUE_NAME.REMOVE_USER,
      inject: [RedisConfigService],
      useFactory: async (config: RedisConfigService) => {
        return { redis: config.getCommonConfig() };
      },
    }),
  ],
  providers: [RemoveUserConsumer],
})
export class UserModule {}
