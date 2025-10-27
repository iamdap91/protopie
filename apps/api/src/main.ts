import { NestFactory } from '@nestjs/core';
import { ApiModule } from './api.module';
import { CommonConfigService } from '@libs/shared/config';
import { ConsoleLogger, Logger } from '@nestjs/common';
import { ResponseInterceptor } from './components/interceptor/global/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(ApiModule, {
    logger: new ConsoleLogger({ json: true }),
  });
  app.useGlobalInterceptors(new ResponseInterceptor());

  const configService = app.get(CommonConfigService);

  const { port } = configService;
  await app.listen(port, () => {
    Logger.log(`listening:${port}`);
  });
}
bootstrap();
