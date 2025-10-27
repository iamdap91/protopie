import { Module } from '@nestjs/common';
import { UserPostgresModule } from '@libs/infra/postgres';
import { UserController } from './controller/user.controller';

@Module({
  imports: [UserPostgresModule],
  controllers: [UserController],
  providers: [],
})
export class UserModule {}
