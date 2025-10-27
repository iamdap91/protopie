import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';

import { RootController, UserController } from './controller';
import { SigninService, SignupService } from './service';

@Module({
  imports: [UserPostgresModule],
  controllers: [RootController, UserController],
  providers: [SignupService, SigninService],
})
export class UserModule {}
