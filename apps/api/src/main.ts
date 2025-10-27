import { ConsoleLogger, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { CommonConfigService } from '@libs/shared/config';

import { ApiModule } from './api.module';
import { ResponseInterceptor } from './components/interceptor/global/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(ApiModule, {
    logger: new ConsoleLogger({ json: true }),
  });
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Swagger 설정
  const config = new DocumentBuilder()
    .setTitle('Protopie API')
    .setDescription('JWT 기반 인증 서비스 API 문서')
    .setVersion('1.0')
    .addTag('auth', '인증 관련 API')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'JWT 토큰을 입력하세요',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const configService = app.get(CommonConfigService);

  const { port } = configService;
  await app.listen(port, () => {
    Logger.log(`🚀 Auth Service is running on: http://localhost:${port}`);
    Logger.log(`📚 Swagger API Docs: http://localhost:${port}/api-docs`);
  });
}
bootstrap();
