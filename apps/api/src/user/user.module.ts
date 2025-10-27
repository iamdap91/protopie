import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';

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
  imports: [UserPostgresModule],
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
