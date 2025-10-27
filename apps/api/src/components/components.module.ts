import { Global, Module } from '@nestjs/common';

import { HashService, JwtService } from './auth';
import { AuthGuard, RolesGuard } from './guards';

@Global()
@Module({
  providers: [JwtService, HashService, AuthGuard, RolesGuard],
  exports: [JwtService, HashService, AuthGuard, RolesGuard],
})
export class ComponentsModule {}
