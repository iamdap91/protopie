import { SetMetadata } from '@nestjs/common';

import { USER_ROLE } from '@libs/infra/postgres';

export const Roles = (...roles: USER_ROLE[]) => SetMetadata('roles', roles);
