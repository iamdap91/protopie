import { Module } from '@nestjs/common';

import { UserPostgresModule } from '@libs/infra/postgres';

import { RootController } from './controller';
import { SigninService, SignupService } from './service';
import { HashService, JwtService } from '../components/auth';

@Module({
  imports: [UserPostgresModule],
  controllers: [RootController],
  providers: [SignupService, SigninService, JwtService, HashService],
})
export class UserModule {}
