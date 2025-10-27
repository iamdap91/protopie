import { ApiProperty } from '@nestjs/swagger';

import { Transform } from 'class-transformer';
import { IsNumber } from 'class-validator';

export class ListOption {
  @ApiProperty({ description: '건너뛸 갯수', required: false, default: 0 })
  @Transform(({ value }) => +value)
  @IsNumber()
  skip: number = 0;

  @ApiProperty({ description: '가져올 갯수', required: false, default: 20 })
  @Transform(({ value }) => +value)
  @IsNumber()
  limit: number = 20;
}
