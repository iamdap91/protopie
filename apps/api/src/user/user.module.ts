import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';
import { QUEUE_NAME, RedisConfigService } from '@libs/shared/config';

import { RootController, UserController } from './controller';
import {
  DeleteUserService,
  FindManyUserService,
  FindOneUserService,
  SigninService,
  SignupService,
  UpdateUserService,
} from './service';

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
  controllers: [RootController, UserController],
  providers: [
    SignupService,
    SigninService,
    DeleteUserService,
    UpdateUserService,
    FindOneUserService,
    FindManyUserService,
  ],
})
export class UserModule {}
