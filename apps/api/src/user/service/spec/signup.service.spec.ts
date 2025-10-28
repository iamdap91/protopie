import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';

import { HashService, JwtService } from '../../../components/auth';
import { SignUpBody } from '../../dto';
import { SignupService } from '../signup.service';

describe('SignupService', () => {
  let service: SignupService;
  let userRepository: jest.Mocked<UserRepository>;
  let jwtService: jest.Mocked<JwtService>;
  let hashService: jest.Mocked<HashService>;

  const mockUserRepository = {
    findOneByEmail: jest.fn(),
    save: jest.fn(),
  };

  const mockJwtService = {
    generateTokenPair: jest.fn(),
  };

  const mockHashService = {
    hashPassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SignupService,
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

    service = module.get<SignupService>(SignupService);
    userRepository = module.get(UserRepository);
    jwtService = module.get(JwtService);
    hashService = module.get(HashService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const signUpBody: SignUpBody = {
      email: 'newuser@example.com',
      password: 'password1234',
      name: 'New User',
      role: USER_ROLE.MEMBER,
    };

    const hashedPassword = 'hashedPassword123';

    const mockTokens = {
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    };

    it('새로운 사용자를 성공적으로 가입시키고 토큰을 반환해야 함', async () => {
      const savedUser: User = {
        id: 1,
        email: signUpBody.email,
        password: hashedPassword,
        role: signUpBody.role,
        name: signUpBody.name,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      userRepository.findOneByEmail.mockResolvedValue(null);
      hashService.hashPassword.mockResolvedValue(hashedPassword);
      userRepository.save.mockImplementation(async (user: User) => {
        user.id = savedUser.id;
        return user;
      });
      jwtService.generateTokenPair.mockReturnValue(mockTokens);

      const result = await service.exec(signUpBody);

      expect(userRepository.findOneByEmail).toHaveBeenCalledWith(
        signUpBody.email,
      );
      expect(hashService.hashPassword).toHaveBeenCalledWith(
        signUpBody.password,
      );
      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          email: signUpBody.email,
          password: hashedPassword,
          role: signUpBody.role,
          name: signUpBody.name,
        }),
      );
      expect(jwtService.generateTokenPair).toHaveBeenCalledWith({
        userId: savedUser.id,
        email: savedUser.email,
        role: savedUser.role,
      });
      expect(result).toEqual(mockTokens);
    });

    it('이미 존재하는 이메일로 가입하려고 하면 ForbiddenException을 던져야 함', async () => {
      const existingUser: User = {
        id: 1,
        email: signUpBody.email,
        password: 'existingHashedPassword',
        role: USER_ROLE.MEMBER,
        name: 'Existing User',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      userRepository.findOneByEmail.mockResolvedValue(existingUser);

      await expect(service.exec(signUpBody)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.exec(signUpBody)).rejects.toThrow(
        '이메일이 사용중입니다.',
      );

      expect(userRepository.findOneByEmail).toHaveBeenCalledWith(
        signUpBody.email,
      );
      expect(hashService.hashPassword).not.toHaveBeenCalled();
      expect(userRepository.save).not.toHaveBeenCalled();
      expect(jwtService.generateTokenPair).not.toHaveBeenCalled();
    });

    it('비밀번호는 해시되어 저장되어야 함', async () => {
      const savedUser: User = {
        id: 1,
        email: signUpBody.email,
        password: hashedPassword,
        role: signUpBody.role,
        name: signUpBody.name,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      userRepository.findOneByEmail.mockResolvedValue(null);
      hashService.hashPassword.mockResolvedValue(hashedPassword);
      userRepository.save.mockResolvedValue(savedUser);
      jwtService.generateTokenPair.mockReturnValue(mockTokens);

      await service.exec(signUpBody);

      expect(hashService.hashPassword).toHaveBeenCalledWith(
        signUpBody.password,
      );
      expect(userRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          password: hashedPassword,
        }),
      );
      expect(userRepository.save).not.toHaveBeenCalledWith(
        expect.objectContaining({
          password: signUpBody.password,
        }),
      );
    });
  });
});
