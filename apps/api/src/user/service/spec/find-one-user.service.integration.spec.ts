import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { PostgresConfigService, AppConfigModule } from '@libs/shared/config';

import { JwtPayload } from '../../../components/auth';
import { UserResponse } from '../../dto';
import { FindOneUserService } from '../find-one-user.service';

describe('FindOneUserService Integration Test', () => {
  let service: FindOneUserService;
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
        FindOneUserService,
      ],
    }).compile();

    service = module.get<FindOneUserService>(FindOneUserService);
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
        email: `test-admin-findone@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.ADMIN,
        name: 'Admin User',
      });
      adminUser = (await userRepository.save(adminUserEntity)) as User;

      const testUserEntity = User.create({
        email: `test-user-findone@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Test User',
      });
      testUser = (await userRepository.save(testUserEntity)) as User;

      const otherUserEntity = User.create({
        email: `other-user-findone@example.com`,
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

    it('ADMIN 사용자는 다른 사용자의 정보를 실제로 조회할 수 있어야 함', async () => {
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      // 조회 실행
      const result = await service.exec(testUser.id, adminPayload);

      // 결과 검증
      expect(result).toBeInstanceOf(UserResponse);
      expect(result.id).toBe(testUser.id);
      expect(result.email).toBe(testUser.email);
      expect(result.name).toBe(testUser.name);
      expect(result.role).toBe(USER_ROLE.MEMBER);
    });

    it('MEMBER 사용자는 본인의 정보를 실제로 조회할 수 있어야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: testUser.id,
        email: testUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      // 조회 실행
      const result = await service.exec(testUser.id, memberPayload);

      // 결과 검증
      expect(result).toBeInstanceOf(UserResponse);
      expect(result.id).toBe(testUser.id);
      expect(result.email).toBe(testUser.email);
      expect(result.name).toBe(testUser.name);
      expect(result.role).toBe(USER_ROLE.MEMBER);
    });

    it('MEMBER 사용자가 다른 사용자의 정보를 조회하려고 하면 ForbiddenException을 던져야 함', async () => {
      const memberPayload: JwtPayload = {
        userId: otherUser.id,
        email: otherUser.email,
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      // 조회 시도 - 예외 발생해야 함
      await expect(service.exec(testUser.id, memberPayload)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.exec(testUser.id, memberPayload)).rejects.toThrow(
        '본인의 정보만 조회할 수 있습니다.',
      );
    });

    it('존재하지 않는 사용자를 조회하려고 하면 NotFoundException을 던져야 함', async () => {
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
      await expect(
        service.exec(nonExistentUserId, adminPayload),
      ).rejects.toThrow('유저 정보가 존재하지 않습니다.');
    });

    it('MEMBER 사용자가 본인의 정보를 조회할 때 존재하지 않으면 NotFoundException을 던져야 함', async () => {
      const nonExistentUserId = 999998;
      const memberPayload: JwtPayload = {
        userId: nonExistentUserId,
        email: 'nonexistent@example.com',
        role: USER_ROLE.MEMBER,
        type: 'access',
      };

      await expect(
        service.exec(nonExistentUserId, memberPayload),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.exec(nonExistentUserId, memberPayload),
      ).rejects.toThrow('유저 정보가 존재하지 않습니다.');
    });

    it('실제 데이터베이스에서 조회한 사용자 정보가 올바른 형식으로 반환되어야 함', async () => {
      const adminPayload: JwtPayload = {
        userId: adminUser.id,
        email: adminUser.email,
        role: USER_ROLE.ADMIN,
        type: 'access',
      };

      // 조회 실행
      const result = await service.exec(testUser.id, adminPayload);

      // UserResponse 형식 검증
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('role');
      expect(result).not.toHaveProperty('password'); // password는 포함되지 않아야 함
      expect(result).not.toHaveProperty('createdAt'); // createdAt은 포함되지 않아야 함
      expect(result).not.toHaveProperty('updatedAt'); // updatedAt은 포함되지 않아야 함

      // 타입 검증
      expect(typeof result.id).toBe('number');
      expect(typeof result.email).toBe('string');
      expect(typeof result.name).toBe('string');
      expect(typeof result.role).toBe('string');
    });
  });
});
