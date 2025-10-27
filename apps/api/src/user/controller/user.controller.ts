import { Controller, Delete, Get, Put } from '@nestjs/common';

import { USER_ROLE } from '@libs/infra/postgres';

import { Roles } from '../../components/decorators';

@Controller('users')
export class UserController {
  constructor() {}

  @Delete(':userId')
  async deleteOne() {
    return { status: 'ok' };
  }

  @Put(':userId')
  async updateOne() {
    return { status: 'ok' };
  }

  @Get(':userId')
  async findOne() {
    return { status: 'ok' };
  }

  @Get('')
  @Roles(USER_ROLE.ADMIN) // Admin만 접근 가능
  async findMany() {
    return { status: 'ok' };
  }
}
