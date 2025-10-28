import { OnQueueActive, OnQueueError, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';

import { Job } from 'bull';

export class BaseConsumer {
  @OnQueueActive()
  async onQueueActive(job: Job) {
    Logger.log(`queue: ${job.queue.name}, jobId: ${job.id} start`);
  }

  @OnQueueFailed()
  async onQueueFailed(job: Job) {
    Logger.error(`data: ${job?.data}  Failed : ${job?.failedReason}`);
  }

  @OnQueueError()
  async OnQueueError(e) {
    Logger.error(JSON.stringify(e));
  }
}
