import { Entity } from 'typeorm';
import { BaseEntity } from '../../base.entity';

@Entity('users')
export class User extends BaseEntity {}
