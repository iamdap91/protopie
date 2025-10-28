import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';

import { JwtPayload } from '../../../components/auth';
import { UpdateUserBody } from '../../dto';
import { UpdateUserService } from '../update-user.service';

describe('UpdateUserService', () => {
  let service: UpdateUserService;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUserRepository = {
    findOneById: jest.fn(),
    updateOneById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateUserService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UpdateUserService>(UpdateUserService);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const userId = 1;
    const updateBody: UpdateUserBody = {
      name: 'Updated Name',
    };

    const mockUser: User = {
      id: userId,
      email: 'test@example.com',
      password: 'hashedPassword',
      role: USER_ROLE.MEMBER,
      name: 'Test User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('ADMIN 사용자는 다른 사용자의 정보를 업데이트할 수 있어야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.updateOneById.mockResolvedValue(undefined);

      await service.exec(userId, updateBody, adminUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.updateOneById).toHaveBeenCalledWith(
        userId,
        updateBody,
      );
    });

    it('MEMBER 사용자는 본인의 정보를 업데이트할 수 있어야 함', async () => {
      const memberUser: JwtPayload = {
        userId: userId,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.updateOneById.mockResolvedValue(undefined);

      await service.exec(userId, updateBody, memberUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.updateOneById).toHaveBeenCalledWith(
        userId,
        updateBody,
      );
    });

    it('MEMBER 사용자가 다른 사용자의 정보를 업데이트하려고 하면 ForbiddenException을 던져야 함', async () => {
      const memberUser: JwtPayload = {
        userId: 2,
        email: 'other@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      await expect(
        service.exec(userId, updateBody, memberUser),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        service.exec(userId, updateBody, memberUser),
      ).rejects.toThrow('본인의 정보만 업데이트할 수 있습니다.');

      expect(userRepository.findOneById).not.toHaveBeenCalled();
      expect(userRepository.updateOneById).not.toHaveBeenCalled();
    });

    it('존재하지 않는 사용자를 업데이트하려고 하면 NotFoundException을 던져야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(null);

      await expect(service.exec(userId, updateBody, adminUser)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.exec(userId, updateBody, adminUser)).rejects.toThrow(
        '유저 정보가 존재하지 않습니다.',
      );

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.updateOneById).not.toHaveBeenCalled();
    });

    it('MEMBER 사용자가 본인의 정보를 업데이트할 때 존재하지 않으면 NotFoundException을 던져야 함', async () => {
      const memberUser: JwtPayload = {
        userId: userId,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(null);

      await expect(
        service.exec(userId, updateBody, memberUser),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.exec(userId, updateBody, memberUser),
      ).rejects.toThrow('유저 정보가 존재하지 않습니다.');

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.updateOneById).not.toHaveBeenCalled();
    });
  });
});
