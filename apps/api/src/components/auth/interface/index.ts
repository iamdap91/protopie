import { USER_ROLE } from '@libs/infra/postgres';

export interface JwtPayload {
  userId: number;
  email: string;
  role: USER_ROLE;
  type: 'access' | 'refresh';
}
