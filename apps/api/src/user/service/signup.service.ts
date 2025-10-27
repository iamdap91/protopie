import { Injectable } from '@nestjs/common';

import { User, UserRepository } from '@libs/infra/postgres';

import { SignUpBody } from '../dto';

@Injectable()
export class SignupService {
  constructor(private readonly repo: UserRepository) {}

  async exec(body: SignUpBody) {
    const user = User.create(body);
    await this.repo.save(user);
  }
}
