import { User, USER_ROLE } from '@libs/infra/postgres';
import { Expose, plainToInstance } from 'class-transformer';

export class UserResponse {
  @Expose()
  id: number;

  @Expose()
  email: string;

  @Expose()
  role: USER_ROLE;

  @Expose()
  name?: string;

  static fromEntity(entity: User) {
    return plainToInstance(UserResponse, entity, {
      excludeExtraneousValues: true,
    });
  }
}
