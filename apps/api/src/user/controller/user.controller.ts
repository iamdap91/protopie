import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import {
  CreateUserDto,
  UpdateUserDto,
  QueryUserDto,
  UserResponseDto,
  PaginatedUserResponseDto,
} from '../dto';

@Controller('users')
export class UserController {
  constructor() {}
  //
  // /**
  //  * GET /users - 모든 사용자 정보 조회 (Admin 전용, 페이징 처리)
  //  */
  // @Get()
  // async getAllUsers(
  //   @Query() queryDto: QueryUserDto,
  // ): Promise<PaginatedUserResponseDto> {
  //   // TODO: Admin 권한 체크 가드 추가 필요
  // }
  //
  // /**
  //  * GET /users/:userId - 특정 사용자 정보 조회
  //  */
  // @Get(':userId')
  // async getUserById(
  //   @Param('userId', ParseIntPipe) userId: number,
  // ): Promise<UserResponseDto> {}
  //
  // /**
  //  * POST /users - 새로운 사용자 생성
  //  */
  // @Post()
  // @HttpCode(HttpStatus.CREATED)
  // async createUser(
  //   @Body() createUserDto: CreateUserDto,
  // ): Promise<UserResponseDto> {}
  //
  // /**
  //  * PUT /users/:userId - 특정 사용자 정보 변경
  //  */
  // @Put(':userId')
  // async updateUser(
  //   @Param('userId', ParseIntPipe) userId: number,
  //   @Body() updateUserDto: UpdateUserDto,
  // ): Promise<UserResponseDto> {}
  //
  // /**
  //  * DELETE /users/:userId - 특정 사용자 정보 삭제 (탈퇴)
  //  */
  // @Delete(':userId')
  // @HttpCode(HttpStatus.NO_CONTENT)
  // async deleteUser(
  //   @Param('userId', ParseIntPipe) userId: number,
  // ): Promise<void> {}
}
