import { BullModule } from '@nestjs/bull';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import {
  QUEUE_NAME,
  PostgresConfigService,
  AppConfigModule,
  RedisConfigService,
} from '@libs/shared/config';

import { JwtPayload } from '../../../components/auth';
import { DeleteUserService } from '../delete-user.service';

describe('DeleteUserService Integration Test', () => {
  let service: DeleteUserService;
  let userRepository: UserRepository;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        AppConfigModule,
        TypeOrmModule.forRootAsync({
          inject: [PostgresConfigService],
          useFactory: (config: PostgresConfigService) => ({
            ...config.getConfig(),
            entities: [User],
            synchronize: false,
          }),
        }),
        TypeOrmModule.forFeature([User]),
        BullModule.registerQueueAsync({
          name: QUEUE_NAME.REMOVE_USER,
          inject: [RedisConfigService],
          useFactory: async (config: RedisConfigService) => {
            return { redis: config.getCommonConfig() };
          },
        }),
      ],
      providers: [
        PostgresConfigService,
        {
          provide: 'CONFIGURATION(postgres)',
          useValue: {
            type: 'postgres',
            host: process.env.POSTGRES_HOST || 'localhost',
            port: parseInt(process.env.POSTGRES_PORT || '5432'),
            username: process.env.POSTGRES_USER || 'postgres',
            password: process.env.POSTGRES_PASSWORD || 'postgres',
            database: process.env.POSTGRES_DATABASE || 'protopie',
          },
        },
        {
          provide: 'CONFIGURATION(redis)',
          useValue: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            db: parseInt(process.env.REDIS_DB || '0'),
          },
        },

        UserRepository,
        DeleteUserService,
      ],
    }).compile();

    service = module.get<DeleteUserService>(DeleteUserService);
    userRepository = module.get<UserRepository>(UserRepository);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('exec - 실제 데이터베이스 연동', () => {
    let adminUser: User;
    let testUser: User;
    let otherUser: User;

    beforeEach(async () => {
      // 테스트용 사용자 생성
      const adminUserEntity = User.create({
        email: `test-admin@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.ADMIN,
        name: 'Admin User',
      });
      adminUser = (await userRepository.save(adminUserEntity)) as User;

      const testUserEntity = User.create({
        email: `test-user@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Test User',
      });
      testUser = (await userRepository.save(testUserEntity)) as User;

      const otherUserEntity = User.create({
        email: `other-user@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Other User',
      });
      otherUser = (await userRepository.save(otherUserEntity)) as User;
    });

    afterEach(async () => {
      // 테스트 데이터 정리
      if (testUser?.id) {
        await userRepository.deleteOneById(testUser.id).catch(() => {});
      }

      if (adminUser?.id) {
        await userRepository.deleteOneById(adminUser.id).catch(() => {});
      }

      if (otherUser?.id) {
        await userRepository.deleteOneById(otherUser.id).catch(() => {});
      }
    });

    it('ADMIN 사용자는 다른 사용자를 실제로 삭제할 수 있어야 함', async () => {
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      // 삭제 전 사용자 존재 확인
      const userBeforeDelete = await userRepository.findOneById(testUser.id);
      expect(userBeforeDelete).not.toBeNull();
      expect(userBeforeDelete?.id).toBe(testUser.id);

      // 삭제 실행
      await service.exec(testUser.id, adminPayload);

      // 삭제 후 사용자 존재하지 않음 확인
      const userAfterDelete = await userRepository.findOneById(testUser.id);
      expect(userAfterDelete).toBeNull();
    });

    it('MEMBER 사용자는 본인의 정보를 실제로 삭제할 수 있어야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: testUser.id,
        email: testUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      // 삭제 전 사용자 존재 확인
      const userBeforeDelete = await userRepository.findOneById(testUser.id);
      expect(userBeforeDelete).not.toBeNull();

      // 삭제 실행
      await service.exec(testUser.id, memberPayload);

      // 삭제 후 사용자 존재하지 않음 확인
      const userAfterDelete = await userRepository.findOneById(testUser.id);
      expect(userAfterDelete).toBeNull();
    });

    it('MEMBER 사용자가 다른 사용자를 삭제하려고 하면 ForbiddenException을 던지고 데이터는 삭제되지 않아야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: otherUser.id,
        email: otherUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      // 삭제 시도 - 예외 발생해야 함
      await expect(service.exec(testUser.id, memberPayload)).rejects.toThrow(
        ForbiddenException,
      );

      // 사용자가 여전히 존재하는지 확인
      const userAfterAttempt = await userRepository.findOneById(testUser.id);
      expect(userAfterAttempt).not.toBeNull();
      expect(userAfterAttempt?.id).toBe(testUser.id);
    });

    it('존재하지 않는 사용자를 삭제하려고 하면 NotFoundException을 던져야 함', async () => {
      const nonExistentUserId = 999999;
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      await expect(
        service.exec(nonExistentUserId, adminPayload),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
