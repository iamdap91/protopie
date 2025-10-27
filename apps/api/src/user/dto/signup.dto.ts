import { USER_ROLE } from '@libs/infra/postgres';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MinLength,
} from 'class-validator';

export class SignUpBody {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @IsEnum(USER_ROLE)
  @IsNotEmpty()
  role: USER_ROLE;
}
