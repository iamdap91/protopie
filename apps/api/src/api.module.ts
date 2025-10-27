import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';

import { CoreModule } from '@libs/shared/core';

import { ComponentsModule } from './components/components.module';
import { AuthGuard, RolesGuard } from './components/guards';
import { HttpExceptionFilter } from './components/interceptor/http-exception.filter';
import { LoggingInterceptor } from './components/interceptor/request-logger.interceptor';
import { validationExceptionFilter } from './components/interceptor/validation-exception.filter';
import { UserModule } from './user/user.module';

@Module({
  imports: [CoreModule, ComponentsModule, UserModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useFactory: () => {
        return new ValidationPipe({
          exceptionFactory: validationExceptionFilter,
          whitelist: true,
          transform: true,
          transformOptions: {
            ignoreDecorators: true,
          },
        });
      },
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class ApiModule {}
