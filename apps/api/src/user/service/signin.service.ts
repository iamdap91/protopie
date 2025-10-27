import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';

import { HashService, JwtService } from '../../components/auth';
import { SignInBody } from '../dto';

@Injectable()
export class SigninService {
  constructor(
    private readonly repo: UserRepository,
    private readonly jwtService: JwtService,
    private readonly hashService: HashService,
  ) {}

  async exec(body: SignInBody) {
    const user = await this.repo.findOneByEmail(body.email);
    if (!user) {
      throw new NotFoundException('유저가 존재하지 않습니다.');
    }

    const match = await this.hashService.comparePassword(
      body.password,
      user.password,
    );
    if (!match) {
      throw new UnauthorizedException('인증 정보가 일치하지 않습니다.');
    }

    const tokens = this.jwtService.generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { ...tokens };
  }
}
