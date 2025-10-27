import { Controller, Get, Post } from '@nestjs/common';

import { SigninService, SignupService } from '../service';

@Controller('')
export class RootController {
  constructor(
    private readonly signUpService: SignupService,
    private readonly signInService: SigninService,
  ) {}

  @Get('health')
  async health() {
    return { status: 'ok' };
  }

  /**
   * 사용자 가입
   */
  @Post('signup')
  async signUp() {}

  /**
   * 로그인
   */
  @Post('signin')
  async signIn() {}
}
