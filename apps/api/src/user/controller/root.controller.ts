import { Body, Controller, Get, Post } from '@nestjs/common';

import { Public } from '../../components/decorators';
import { SignInBody, SignUpBody } from '../dto';
import { SigninService, SignupService } from '../service';

@Controller('')
export class RootController {
  constructor(
    private readonly signUpService: SignupService,
    private readonly signInService: SigninService,
  ) {}

  @Public()
  @Get('health')
  async health() {
    return { status: 'ok' };
  }

  /**
   * 사용자 가입
   */

  @Public()
  @Post('signup')
  async signUp(@Body() body: SignUpBody) {
    return this.signUpService.exec(body);
  }

  /**
   * 로그인
   */
  @Public()
  @Post('signin')
  async signIn(@Body() body: SignInBody) {
    return this.signInService.exec(body);
  }
}
