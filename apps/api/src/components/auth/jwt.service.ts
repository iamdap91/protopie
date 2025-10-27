import { Injectable, UnauthorizedException } from '@nestjs/common';

import { CommonConfigService } from '@libs/shared/config';
import * as jwt from 'jsonwebtoken';

import { JwtPayload } from './interface';

@Injectable()
export class JwtService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;
  private readonly accessTokenExpiresIn = '15m';
  private readonly refreshTokenExpiresIn = '7d';

  constructor(private readonly configService: CommonConfigService) {
    // @todo auth 변수 config로 빼기
    // 환경 변수에서 JWT 시크릿 가져오기 (없으면 기본값 사용)
    this.accessTokenSecret =
      process.env.JWT_ACCESS_SECRET || 'access-secret-key';
    this.refreshTokenSecret =
      process.env.JWT_REFRESH_SECRET || 'refresh-secret-key';
  }

  /**
   * Access Token 생성
   */
  generateAccessToken(payload: Omit<JwtPayload, 'type'>): string {
    const jwtPayload: JwtPayload = {
      ...payload,
      type: 'access',
    };

    return jwt.sign(jwtPayload, this.accessTokenSecret, {
      expiresIn: this.accessTokenExpiresIn,
    } as jwt.SignOptions);
  }

  /**
   * Refresh Token 생성
   */
  generateRefreshToken(payload: Omit<JwtPayload, 'type'>): string {
    const jwtPayload: JwtPayload = {
      ...payload,
      type: 'refresh',
    };

    return jwt.sign(jwtPayload, this.refreshTokenSecret, {
      expiresIn: this.refreshTokenExpiresIn,
    } as jwt.SignOptions);
  }

  /**
   * Access Token 검증
   */
  verifyAccessToken(token: string): JwtPayload {
    try {
      const payload = jwt.verify(token, this.accessTokenSecret) as JwtPayload;

      if (payload.type !== 'access') {
        throw new UnauthorizedException('잘못된 토큰 타입');
      }

      return payload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedException('잘못된 토큰');
      }
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('토큰 만료');
      }
      throw error;
    }
  }

  /**
   * Refresh Token 검증
   */
  verifyRefreshToken(token: string): JwtPayload {
    try {
      const payload = jwt.verify(token, this.refreshTokenSecret) as JwtPayload;

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('유효하지 않은 리프레쉬 토큰 타입');
      }

      return payload;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedException('잘못된 리프레쉬 토큰');
      }
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('리프레쉬 토큰 만료');
      }
      throw error;
    }
  }

  /**
   * 토큰 페어 생성
   */
  generateTokenPair(payload: Omit<JwtPayload, 'type'>): {
    accessToken: string;
    refreshToken: string;
  } {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }
}
