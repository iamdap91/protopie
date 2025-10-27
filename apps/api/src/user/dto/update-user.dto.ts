import { PickType } from '@nestjs/swagger';

import { SignUpBody } from './signup.dto';

export class UpdateUserBody extends PickType(SignUpBody, ['email']) {}
