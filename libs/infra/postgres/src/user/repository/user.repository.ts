import { EntityManager } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { User } from '../entity';
import { InjectEntityManager } from '@nestjs/typeorm';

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
