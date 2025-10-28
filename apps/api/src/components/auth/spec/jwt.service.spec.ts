import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE } from '@libs/infra/postgres';
import { CommonConfigService } from '@libs/shared/config';
import * as jwt from 'jsonwebtoken';

import { JwtPayload } from '../interface';
import { JwtService } from '../jwt.service';

jest.mock('jsonwebtoken');

describe('JwtService', () => {
  let service: JwtService;
  const mockedJwt = jwt as jest.Mocked<typeof jwt>;

  const mockConfigService = {
    // CommonConfigService의 필요한 메서드들을 mock
  };

  beforeEach(async () => {
    // 환경 변수 설정
    process.env.JWT_ACCESS_SECRET = 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtService,
        {
          provide: CommonConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<JwtService>(JwtService);
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete process.env.JWT_ACCESS_SECRET;
    delete process.env.JWT_REFRESH_SECRET;
  });

  describe('generateAccessToken', () => {
    it('Access Token을 생성해야 함', () => {
      const payload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
      };
      const expectedToken = 'generated-access-token';

      mockedJwt.sign.mockReturnValue(expectedToken as any);

      const result = service.generateAccessToken(payload);

      expect(jwt.sign).toHaveBeenCalledWith(
        { ...payload, type: 'access' },
        'test-access-secret',
        { expiresIn: '1d' },
      );
      expect(result).toBe(expectedToken);
    });
  });

  describe('generateRefreshToken', () => {
    it('Refresh Token을 생성해야 함', () => {
      const payload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
      };
      const expectedToken = 'generated-refresh-token';

      mockedJwt.sign.mockReturnValue(expectedToken as any);

      const result = service.generateRefreshToken(payload);

      expect(jwt.sign).toHaveBeenCalledWith(
        { ...payload, type: 'refresh' },
        'test-refresh-secret',
        { expiresIn: '7d' },
      );
      expect(result).toBe(expectedToken);
    });
  });

  describe('verifyAccessToken', () => {
    it('유효한 Access Token을 검증하고 payload를 반환해야 함', () => {
      const token = 'valid-access-token';
      const expectedPayload: JwtPayload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      mockedJwt.verify.mockReturnValue(expectedPayload as any);

      const result = service.verifyAccessToken(token);

      expect(jwt.verify).toHaveBeenCalledWith(token, 'test-access-secret');
      expect(result).toEqual(expectedPayload);
    });

    it('type이 access가 아니면 UnauthorizedException을 던져야 함', () => {
      const token = 'invalid-type-token';
      const payload: JwtPayload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'refresh',
      };

      mockedJwt.verify.mockReturnValue(payload as any);

      expect(() => service.verifyAccessToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyAccessToken(token)).toThrow(
        '잘못된 토큰 타입',
      );
    });

    it('잘못된 토큰이면 UnauthorizedException을 던져야 함', () => {
      const token = 'invalid-token';

      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('invalid token');
      });

      expect(() => service.verifyAccessToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyAccessToken(token)).toThrow('잘못된 토큰');
    });

    it('만료된 토큰이면 UnauthorizedException을 던져야 함', () => {
      const token = 'expired-token';

      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.TokenExpiredError('jwt expired', new Date());
      });

      expect(() => service.verifyAccessToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyAccessToken(token)).toThrow('토큰 만료');
    });
  });

  describe('verifyRefreshToken', () => {
    it('유효한 Refresh Token을 검증하고 payload를 반환해야 함', () => {
      const token = 'valid-refresh-token';
      const expectedPayload: JwtPayload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'refresh',
      };

      mockedJwt.verify.mockReturnValue(expectedPayload as any);

      const result = service.verifyRefreshToken(token);

      expect(jwt.verify).toHaveBeenCalledWith(token, 'test-refresh-secret');
      expect(result).toEqual(expectedPayload);
    });

    it('type이 refresh가 아니면 UnauthorizedException을 던져야 함', () => {
      const token = 'invalid-type-token';
      const payload: JwtPayload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      mockedJwt.verify.mockReturnValue(payload as any);

      expect(() => service.verifyRefreshToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyRefreshToken(token)).toThrow(
        '유효하지 않은 리프레쉬 토큰 타입',
      );
    });

    it('잘못된 리프레쉬 토큰이면 UnauthorizedException을 던져야 함', () => {
      const token = 'invalid-refresh-token';

      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.JsonWebTokenError('invalid token');
      });

      expect(() => service.verifyRefreshToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyRefreshToken(token)).toThrow(
        '잘못된 리프레쉬 토큰',
      );
    });

    it('만료된 리프레쉬 토큰이면 UnauthorizedException을 던져야 함', () => {
      const token = 'expired-refresh-token';

      mockedJwt.verify.mockImplementation(() => {
        throw new jwt.TokenExpiredError('jwt expired', new Date());
      });

      expect(() => service.verifyRefreshToken(token)).toThrow(
        UnauthorizedException,
      );
      expect(() => service.verifyRefreshToken(token)).toThrow(
        '리프레쉬 토큰 만료',
      );
    });
  });

  describe('generateTokenPair', () => {
    it('Access Token과 Refresh Token을 함께 생성해야 함', () => {
      const payload = {
        userId: 1,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
      };
      const accessToken = 'access-token';
      const refreshToken = 'refresh-token';

      mockedJwt.sign
        .mockReturnValueOnce(accessToken as any)
        .mockReturnValueOnce(refreshToken as any);

      const result = service.generateTokenPair(payload);

      expect(result).toEqual({ accessToken, refreshToken });
      expect(jwt.sign).toHaveBeenCalledTimes(2);
    });
  });
});
