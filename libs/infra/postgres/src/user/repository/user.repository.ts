import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';

import { EntityManager } from 'typeorm';

import { User } from '../entity';

@Injectable()
export class UserRepository {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async save(entity: User | User[]): Promise<User | User[]> {
    return await this.entityManager.save(entity);
  }
}
