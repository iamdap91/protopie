import { ConsoleLogger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { ConsumerModule } from './consumer.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice(ConsumerModule, {
    logger: new ConsoleLogger({ json: true }),
  });
  await app.listen();
}
bootstrap();
