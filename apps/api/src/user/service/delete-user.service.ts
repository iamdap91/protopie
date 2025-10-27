import { Injectable, NotFoundException } from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';

@Injectable()
export class DeleteUserService {
  constructor(private readonly repo: UserRepository) {}

  async exec(userId: number) {
    const user = await this.repo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('유저 정보가 존재하지 않습니다.');
    }

    await this.repo.deleteOneById(userId);
    // @todo 큐에 메시지 던지기
  }
}
