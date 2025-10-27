import { SetMetadata } from '@nestjs/common';

/**
 * 공개 엔드포인트 표시 데코레이터
 * 이 데코레이터가 있는 엔드포인트는 인증 없이 접근 가능
 */
export const Public = () => SetMetadata('isPublic', true);
