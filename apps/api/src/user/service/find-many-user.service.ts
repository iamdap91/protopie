import { Injectable } from '@nestjs/common';

import { UserRepository } from '@libs/infra/postgres';

import { ListOption, ListResponse } from '../../components/type';
import { UserResponse } from '../dto';

@Injectable()
export class FindManyUserService {
  constructor(private readonly repo: UserRepository) {}

  async exec({ skip, limit }: ListOption): Promise<ListResponse<UserResponse>> {
    const list = await this.repo.list(skip, limit);

    return {
      ...list,
      items: list.items.map((user) => UserResponse.fromEntity(user)),
    };
  }
}
