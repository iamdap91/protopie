import { Body, Controller, Delete, Get, Post, Put } from '@nestjs/common';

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
  async findMany() {
    return { status: 'ok' };
  }
}
