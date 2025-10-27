import { ForbiddenException, Injectable } from '@nestjs/common';

import { User, UserRepository } from '@libs/infra/postgres';

import { HashService, JwtService } from '../../components/auth';
import { SignUpBody } from '../dto';

@Injectable()
export class SignupService {
  constructor(
    private readonly repo: UserRepository,
    private readonly jwtService: JwtService,
    private readonly hashService: HashService,
  ) {}

  async exec(body: SignUpBody) {
    const prevUser = await this.repo.findOneByEmail(body.email);
    if (prevUser) {
      throw new ForbiddenException('이메일이 사용중입니다.');
    }

    const user = User.create({
      ...body,
      password: await this.hashService.hashPassword(body.password),
    });
    await this.repo.save(user);

    const tokens = this.jwtService.generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { ...tokens };
  }
}
