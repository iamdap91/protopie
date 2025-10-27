import { User } from '@libs/infra/postgres';

export class UserResponseDto {
  id: number;
  email: string;
  name: string;
  createdAt: Date;

  static fromEntity(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.email = user.email;
    dto.name = user.name;
    dto.createdAt = user.createdAt;
    return dto;
  }
}

export class PaginatedUserResponseDto {
  users: UserResponseDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;

  constructor(users: User[], total: number, page: number, limit: number) {
    this.users = users.map((user) => UserResponseDto.fromEntity(user));
    this.total = total;
    this.page = page;
    this.limit = limit;
    this.totalPages = Math.ceil(total / limit);
  }
}
