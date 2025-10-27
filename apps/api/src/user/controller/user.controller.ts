import { Controller, Delete, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { USER_ROLE } from '@libs/infra/postgres';

import { Roles } from '../../components/decorators';
import { UpdateUserBody } from '../dto';
import {
  DeleteUserService,
  FindOneUserService,
  UpdateUserService,
} from '../service';

@ApiBearerAuth('access-token')
@Controller('users')
export class UserController {
  constructor(
    private readonly deleteUserService: DeleteUserService,
    private readonly updateUserService: UpdateUserService,
    private readonly findOneUserService: FindOneUserService,
  ) {}

  @Delete(':userId')
  async deleteOne(@Param('userId') userId: string) {
    await this.deleteUserService.exec(+userId);
  }

  @Put(':userId')
  async updateOne(@Param('userId') userId: string, body: UpdateUserBody) {
    await this.updateUserService.exec(+userId, body);
  }

  @Get('')
  @Roles(USER_ROLE.ADMIN) // Admin만 접근 가능
  async findMany() {
    return { status: 'ok' };
  }

  @Get(':userId')
  async findOne(@Param('userId') userId: string) {
    return await this.findOneUserService.exec(+userId);
  }
}
