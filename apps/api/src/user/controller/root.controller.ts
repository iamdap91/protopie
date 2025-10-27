import { Body, Controller, Get, Post } from '@nestjs/common';

import { SignUpBody } from '../dto';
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
  async signUp(@Body() body: SignUpBody) {
    return this.signUpService.exec(body);
  }

  /**
   * 로그인
   */
  @Post('signin')
  async signIn() {
    return this.signInService.exec();
  }
}
