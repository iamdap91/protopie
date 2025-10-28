import { Module } from '@nestjs/common';

import { CoreModule } from '@libs/shared/core';

import { UserModule } from './user';

@Module({
  imports: [CoreModule, UserModule],
})
export class ConsumerModule {}
