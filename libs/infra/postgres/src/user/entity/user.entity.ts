import { plainToInstance } from 'class-transformer';
import { Entity, Column } from 'typeorm';

import { BaseEntity } from '../../base.entity';
import { USER_ROLE } from '../constants';

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 20, enum: USER_ROLE })
  role: USER_ROLE;

  @Column({ type: 'varchar', length: 20, nullable: true })
  name: string;

  static create(param: Partial<User>): User {
    return plainToInstance(User, param);
  }
}
