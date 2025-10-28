import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { USER_ROLE } from '@libs/infra/postgres';

import { JwtPayload } from '../../components/auth/';
import { CurrentUser, Roles } from '../../components/decorators';
import { ListOption, ListResponse } from '../../components/type';
import { UpdateUserBody, UserResponse } from '../dto';
import {
  DeleteUserService,
  FindManyUserService,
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
    private readonly findManyUserService: FindManyUserService,
  ) {}

  @Delete(':userId')
  @Roles(USER_ROLE.ADMIN, USER_ROLE.MEMBER)
  async deleteOne(
    @Param('userId') userId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.deleteUserService.exec(+userId, user);
  }

  @Put(':userId')
  @Roles(USER_ROLE.ADMIN, USER_ROLE.MEMBER)
  async updateOne(
    @Param('userId') userId: string,
    @Body() body: UpdateUserBody,
    @CurrentUser() user: JwtPayload,
  ) {
    await this.updateUserService.exec(+userId, body, user);
  }

  @Get('')
  @Roles(USER_ROLE.ADMIN)
  async findMany(
    @Query() options: ListOption,
  ): Promise<ListResponse<UserResponse>> {
    return await this.findManyUserService.exec(options);
  }

  @Get(':userId')
  @Roles(USER_ROLE.ADMIN, USER_ROLE.MEMBER)
  async findOne(
    @Param('userId') userId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<UserResponse> {
    return await this.findOneUserService.exec(+userId, user);
  }
}
