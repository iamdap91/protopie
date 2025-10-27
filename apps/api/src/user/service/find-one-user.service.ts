import { Injectable, NotFoundException } from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';

import { UserResponse } from '../dto/common';

@Injectable()
export class FindOneUserService {
  constructor(private readonly repo: UserRepository) {}

  async exec(userId: number) {
    const user = await this.repo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('유저 정보가 존재하지 않습니다.');
    }

    return UserResponse.fromEntity(user);
  }
}
