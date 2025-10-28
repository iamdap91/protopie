import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';
import { QUEUE_NAME } from '@libs/shared/config';
import { Job } from 'bull';

import { BaseConsumer } from '../../base.consumer';

@Processor(QUEUE_NAME.REMOVE_USER)
export class RemoveUserConsumer extends BaseConsumer {
  constructor(private readonly repo: UserRepository) {
    super();
  }

  @Process({ concurrency: 1 })
  async exec({ data }: Job<{ userId: number }>) {
    Logger.log(`on delete user: ${data.userId}`);
  }
}
