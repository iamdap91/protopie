import { InjectQueue } from '@nestjs/bull';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { USER_ROLE, UserRepository } from '@libs/infra/postgres';
import { QUEUE_NAME } from '@libs/shared/config';
import { Queue } from 'bull';

import { JwtPayload } from '../../components/auth';

@Injectable()
export class DeleteUserService {
  constructor(
    @InjectQueue(QUEUE_NAME.REMOVE_USER)
    private readonly queue: Queue,
    private readonly repo: UserRepository,
  ) {}

  async exec(userId: number, currentUser: JwtPayload) {
    if (
      currentUser.role === USER_ROLE.MEMBER &&
      currentUser.userId !== userId
    ) {
      throw new ForbiddenException('본인의 정보만 삭제할 수 있습니다.');
    }

    const user = await this.repo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('유저 정보가 존재하지 않습니다.');
    }

    await this.repo.deleteOneById(userId).then(() => {
      this.queue.add({ userId });
    });
  }
}
