import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';

import { EntityManager } from 'typeorm';

import { User } from '../entity';

@Injectable()
export class UserRepository {
  constructor(
    @InjectEntityManager()
    private readonly em: EntityManager,
  ) {}

  async list(skip: number, limit: number) {
    const [total, items] = await Promise.all([
      this.em.count(User, {}),
      this.em.find(User, { skip, take: limit }),
    ]);

    return { total, items, skip, limit };
  }

  async findOneById(id: number) {
    return await this.em.findOne(User, { where: { id } });
  }

  async updateOneById(id: number, data: Partial<User>) {
    await this.em.update(User, id, data);
  }

  async deleteOneById(id: number) {
    await this.em.delete(User, { where: { id } });
  }

  async findOneByEmail(email: string): Promise<User | null> {
    return this.em.findOne(User, { where: { email } });
  }

  async save(entity: User | User[]): Promise<User | User[]> {
    return await this.em.save(entity);
  }
}
