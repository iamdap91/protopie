import { getQueueToken } from '@nestjs/bull';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { QUEUE_NAME } from '@libs/shared/config';
import { Queue } from 'bull';

import { JwtPayload } from '../../../components/auth';
import { DeleteUserService } from '../delete-user.service';

describe('DeleteUserService', () => {
  let service: DeleteUserService;
  let userRepository: jest.Mocked<UserRepository>;
  let queue: jest.Mocked<Queue>;

  const mockQueue = {
    add: jest.fn(),
  };

  const mockUserRepository = {
    findOneById: jest.fn(),
    deleteOneById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteUserService,
        {
          provide: getQueueToken(QUEUE_NAME.REMOVE_USER),
          useValue: mockQueue,
        },
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<DeleteUserService>(DeleteUserService);
    userRepository = module.get(UserRepository);
    queue = module.get(getQueueToken(QUEUE_NAME.REMOVE_USER));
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

    it('ADMIN 사용자는 다른 사용자를 삭제할 수 있어야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.deleteOneById.mockResolvedValue(undefined);
      queue.add.mockResolvedValue({} as any);

      await service.exec(userId, adminUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.deleteOneById).toHaveBeenCalledWith(userId);
      expect(queue.add).toHaveBeenCalledWith({ userId });
    });

    it('MEMBER 사용자는 본인의 정보를 삭제할 수 있어야 함', async () => {
      const memberUser: JwtPayload = {
        userId: userId,
        email: 'test@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.deleteOneById.mockResolvedValue(undefined);
      queue.add.mockResolvedValue({} as any);

      await service.exec(userId, memberUser);

      expect(userRepository.findOneById).toHaveBeenCalledWith(userId);
      expect(userRepository.deleteOneById).toHaveBeenCalledWith(userId);
      expect(queue.add).toHaveBeenCalledWith({ userId });
    });

    it('MEMBER 사용자가 다른 사용자를 삭제하려고 하면 ForbiddenException을 던져야 함', async () => {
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
        '본인의 정보만 삭제할 수 있습니다.',
      );

      expect(userRepository.findOneById).not.toHaveBeenCalled();
      expect(userRepository.deleteOneById).not.toHaveBeenCalled();
      expect(queue.add).not.toHaveBeenCalled();
    });

    it('존재하지 않는 사용자를 삭제하려고 하면 NotFoundException을 던져야 함', async () => {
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
      expect(userRepository.deleteOneById).not.toHaveBeenCalled();
      expect(queue.add).not.toHaveBeenCalled();
    });

    it('사용자 삭제 후 큐에 작업을 추가해야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.deleteOneById.mockResolvedValue(undefined);
      queue.add.mockResolvedValue({} as any);

      await service.exec(userId, adminUser);

      expect(queue.add).toHaveBeenCalledTimes(1);
      expect(queue.add).toHaveBeenCalledWith({ userId });
    });

    it('삭제가 성공한 후에만 큐에 작업을 추가해야 함', async () => {
      const adminUser: JwtPayload = {
        userId: 2,
        email: 'admin@example.com',
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      userRepository.findOneById.mockResolvedValue(mockUser);
      userRepository.deleteOneById.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.exec(userId, adminUser)).rejects.toThrow(
        'Database error',
      );

      expect(userRepository.deleteOneById).toHaveBeenCalledWith(userId);
      expect(queue.add).not.toHaveBeenCalled();
    });
  });
});
