import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { PostgresConfigService, AppConfigModule } from '@libs/shared/config';

import { JwtPayload } from '../../../components/auth';
import { UpdateUserBody } from '../../dto';
import { UpdateUserService } from '../update-user.service';

describe('UpdateUserService Integration Test', () => {
  let service: UpdateUserService;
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
        UserRepository,
        UpdateUserService,
      ],
    }).compile();

    service = module.get<UpdateUserService>(UpdateUserService);
    userRepository = module.get<UserRepository>(UserRepository);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    let adminUser: User;
    let testUser: User;
    let otherUser: User;

    beforeEach(async () => {
      // 테스트용 사용자 생성
      const adminUserEntity = User.create({
        email: `test-admin-update-${Date.now()}@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.ADMIN,
        name: 'Admin User',
      });
      adminUser = (await userRepository.save(adminUserEntity)) as User;

      const testUserEntity = User.create({
        email: `test-user-update-${Date.now()}@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Test User',
      });
      testUser = (await userRepository.save(testUserEntity)) as User;

      const otherUserEntity = User.create({
        email: `other-user-update-${Date.now()}@example.com`,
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

    it('ADMIN 사용자는 다른 사용자의 정보를 실제로 업데이트할 수 있어야 함', async () => {
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      const updateBody: UpdateUserBody = {
        name: 'Updated Test User',
      };

      // 업데이트 전 이름 확인
      const userBeforeUpdate = await userRepository.findOneById(testUser.id);
      expect(userBeforeUpdate?.name).toBe('Test User');

      // 업데이트 실행
      await service.exec(testUser.id, updateBody, adminPayload);

      // 업데이트 후 이름 확인
      const userAfterUpdate = await userRepository.findOneById(testUser.id);
      expect(userAfterUpdate?.name).toBe('Updated Test User');
      expect(userAfterUpdate?.email).toBe(testUser.email); // 다른 필드는 변경되지 않음
      expect(userAfterUpdate?.role).toBe(USER_ROLE.MEMBER);
    });

    it('MEMBER 사용자는 본인의 정보를 실제로 업데이트할 수 있어야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: testUser.id,
        email: testUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      const updateBody: UpdateUserBody = {
        name: 'Self Updated Name',
      };

      // 업데이트 실행
      await service.exec(testUser.id, updateBody, memberPayload);

      // 업데이트 후 확인
      const userAfterUpdate = await userRepository.findOneById(testUser.id);
      expect(userAfterUpdate?.name).toBe('Self Updated Name');
    });

    it('MEMBER 사용자가 다른 사용자의 정보를 업데이트하려고 하면 ForbiddenException을 던지고 데이터는 변경되지 않아야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: otherUser.id,
        email: otherUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      const updateBody: UpdateUserBody = {
        name: 'Unauthorized Update',
      };

      const originalName = testUser.name;

      // 업데이트 시도 - 예외 발생해야 함
      await expect(
        service.exec(testUser.id, updateBody, memberPayload),
      ).rejects.toThrow(ForbiddenException);
      await expect(
        service.exec(testUser.id, updateBody, memberPayload),
      ).rejects.toThrow('본인의 정보만 업데이트할 수 있습니다.');

      // 사용자 정보가 변경되지 않았는지 확인
      const userAfterAttempt = await userRepository.findOneById(testUser.id);
      expect(userAfterAttempt?.name).toBe(originalName);
    });

    it('존재하지 않는 사용자를 업데이트하려고 하면 NotFoundException을 던져야 함', async () => {
      const nonExistentUserId = 999999;
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      const updateBody: UpdateUserBody = {
        name: 'Non Existent User',
      };

      await expect(
        service.exec(nonExistentUserId, updateBody, adminPayload),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.exec(nonExistentUserId, updateBody, adminPayload),
      ).rejects.toThrow('유저 정보가 존재하지 않습니다.');
    });
  });
});
