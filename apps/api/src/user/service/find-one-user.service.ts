import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { USER_ROLE, UserRepository } from '@libs/infra/postgres';

import { JwtPayload } from '../../components/auth';
import { UserResponse } from '../dto';

@Injectable()
export class FindOneUserService {
  constructor(private readonly repo: UserRepository) {}

  async exec(userId: number, currentUser: JwtPayload) {
    if (
      currentUser.role === USER_ROLE.MEMBER &&
      currentUser.userId !== userId
    ) {
      throw new ForbiddenException('본인의 정보만 조회할 수 있습니다.');
    }

    const user = await this.repo.findOneById(userId);
    if (!user) {
      throw new NotFoundException('유저 정보가 존재하지 않습니다.');
    }

    return UserResponse.fromEntity(user);
  }
}
