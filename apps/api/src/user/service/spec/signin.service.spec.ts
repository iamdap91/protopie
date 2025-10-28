import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';

import { HashService, JwtService } from '../../../components/auth';
import { SignInBody } from '../../dto';
import { SigninService } from '../signin.service';

describe('SigninService', () => {
  let service: SigninService;
  let userRepository: jest.Mocked<UserRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let hashService: jest.Mocked<HashService>;

  const mockUserRepository = {
    findOneByEmail: jest.fn(),
  };

  const mockJwtService = {
    generateTokenPair: jest.fn(),
  };

  const mockHashService = {
    comparePassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SigninService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: HashService,
          useValue: mockHashService,
        },
      ],
    }).compile();

    service = module.get<SigninService>(SigninService);
    userRepository = module.get(UserRepository);
    jwtService = module.get(JwtService);
    hashService = module.get(HashService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const signInBody: SignInBody = {
      email: 'test@example.com',
      password: 'password1234',
    };

    const mockUser: User = {
      id: 1,
      email: 'test@example.com',
      password: 'hashedPassword',
      role: USER_ROLE.MEMBER,
      name: 'Test User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockTokens = {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    };

    it('올바른 이메일과 비밀번호로 로그인하면 토큰을 반환해야 함', async () => {
      userRepository.findOneByEmail.mockResolvedValue(mockUser);
      hashService.comparePassword.mockResolvedValue(true);
      jwtService.generateTokenPair.mockReturnValue(mockTokens);

      const result = await service.exec(signInBody);

      expect(userRepository.findOneByEmail).toHaveBeenCalledWith(
        signInBody.email,
      );
      expect(hashService.comparePassword).toHaveBeenCalledWith(
        signInBody.password,
        mockUser.password,
      );
      expect(jwtService.generateTokenPair).toHaveBeenCalledWith({
        userId: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
      });
      expect(result).toEqual(mockTokens);
    });

    it('존재하지 않는 이메일로 로그인하면 NotFoundException을 던져야 함', async () => {
      userRepository.findOneByEmail.mockResolvedValue(null);

      await expect(service.exec(signInBody)).rejects.toThrow(NotFoundException);
      await expect(service.exec(signInBody)).rejects.toThrow(
        '유저가 존재하지 않습니다.',
      );

      expect(userRepository.findOneByEmail).toHaveBeenCalledWith(
        signInBody.email,
      );
      expect(hashService.comparePassword).not.toHaveBeenCalled();
      expect(jwtService.generateTokenPair).not.toHaveBeenCalled();
    });

    it('비밀번호가 일치하지 않으면 UnauthorizedException을 던져야 함', async () => {
      userRepository.findOneByEmail.mockResolvedValue(mockUser);
      hashService.comparePassword.mockResolvedValue(false);

      await expect(service.exec(signInBody)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.exec(signInBody)).rejects.toThrow(
        '인증 정보가 일치하지 않습니다.',
      );

      expect(userRepository.findOneByEmail).toHaveBeenCalledWith(
        signInBody.email,
      );
      expect(hashService.comparePassword).toHaveBeenCalledWith(
        signInBody.password,
        mockUser.password,
      );
      expect(jwtService.generateTokenPair).not.toHaveBeenCalled();
    });

    it('비밀번호 불일치 시 토큰 생성을 호출하지 않아야 함', async () => {
      userRepository.findOneByEmail.mockResolvedValue(mockUser);
      hashService.comparePassword.mockResolvedValue(false);

      await expect(service.exec(signInBody)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(jwtService.generateTokenPair).not.toHaveBeenCalled();
    });
  });
});
