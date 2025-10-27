import { ApiProperty } from '@nestjs/swagger';

export class ListResponse<T> {
  @ApiProperty({ description: '목록 데이터', isArray: true })
  items: T[];

  @ApiProperty({ description: '총 갯수' })
  total: number;

  @ApiProperty({ description: 'skip' })
  skip: number;

  @ApiProperty({ description: 'limit' })
  limit: number;
}
