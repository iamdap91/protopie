import { ApiProperty } from '@nestjs/swagger';

import { USER_ROLE } from '@libs/infra/postgres';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class SignUpBody {
  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password1234' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'user_name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'ADMIN', default: 'MEMBER', enum: USER_ROLE })
  @IsEnum(USER_ROLE)
  @IsNotEmpty()
  role: USER_ROLE;
}
