import { Injectable, NotFoundException } from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';

import { UpdateUserBody } from '../dto';

@Injectable()
export class UpdateUserService {
  constructor(private readonly repo: UserRepository) {}

  async exec(userId: number, body: UpdateUserBody) {
    const user = await this.repo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('유저 정보가 존재하지 않습니다.');
    }

    await this.repo.updateOneById(userId, body);
  }
}
