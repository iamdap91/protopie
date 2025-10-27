import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';

import { RootController } from './controller';
import { SigninService, SignupService } from './service';

@Module({
  imports: [UserPostgresModule],
  controllers: [RootController],
  providers: [SignupService, SigninService],
})
export class UserModule {}
