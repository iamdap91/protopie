import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';

import { JwtPayload } from '../../../components/auth';
import { UserResponse } from '../../dto';
import { FindOneUserService } from '../find-one-user.service';

describe('FindOneUserService', () => {
  let service: FindOneUserService;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUserRepository = {
    findOneById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindOneUserService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<FindOneUserService>(FindOneUserService);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const userId = 1;
    const mockUser: User = {
      id: userId,
      email: 'test@example.com',
      password: 'hashedPassword',
      role: USER_ROLE.MEMBER,
      name: 'Test User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('ADMIN 사용자는 다른 사용자의 정보를 조회할 수 있어야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);

      const result = await service.exec(userId, adminUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(result).toBeInstanceOf(UserResponse);
      expect(result.id).toBe(mockUser.id);
      expect(result.email).toBe(mockUser.email);
      expect(result.name).toBe(mockUser.name);
      expect(result.role).toBe(mockUser.role);
    });

    it('MEMBER 사용자는 본인의 정보를 조회할 수 있어야 함', async () => {
      const memberUser: JwtPayload = {
        userId: userId,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);

      const result = await service.exec(userId, memberUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(result).toBeInstanceOf(UserResponse);
      expect(result.id).toBe(mockUser.id);
      expect(result.email).toBe(mockUser.email);
    });

    it('MEMBER 사용자가 다른 사용자의 정보를 조회하려고 하면 ForbiddenException을 던져야 함', async () => {
      const memberUser: JwtPayload = {
        userId: 2,
        email: 'other@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      await expect(service.exec(userId, memberUser)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.exec(userId, memberUser)).rejects.toThrow(
        '본인의 정보만 조회할 수 있습니다.',
      );

      expect(userRepository.findOneById).not.toHaveBeenCalled();
    });

    it('존재하지 않는 사용자를 조회하려고 하면 NotFoundException을 던져야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(null);

      await expect(service.exec(userId, adminUser)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.exec(userId, adminUser)).rejects.toThrow(
        '유저 정보가 존재하지 않습니다.',
      );

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
    });

    it('MEMBER 사용자가 본인의 정보를 조회할 때 존재하지 않으면 NotFoundException을 던져야 함', async () => {
      const memberUser: JwtPayload = {
        userId: userId,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(null);

      await expect(service.exec(userId, memberUser)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.exec(userId, memberUser)).rejects.toThrow(
        '유저 정보가 존재하지 않습니다.',
      );

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
    });

    it('UserResponse 객체로 변환되어 반환되어야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);

      const result = await service.exec(userId, adminUser);

      expect(result).toBeInstanceOf(UserResponse);
      expect(result).not.toHaveProperty('password');
    });
  });
});
