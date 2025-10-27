import { Controller, Get, Post } from '@nestjs/common';

@Controller('')
export class RootController {
  constructor() {}

  @Get('health')
  async health() {
    return { status: 'ok' };
  }

  /**
   * 사용자 가입
   */
  @Post('signup')
  async signUp(): Promise<void> {}

  /**
   * 로그인
   */
  @Post('signin')
  async signIn() {}
}
