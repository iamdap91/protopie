import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { PostgresConfigService, AppConfigModule } from '@libs/shared/config';

import { ListOption } from '../../../components/type';
import { UserResponse } from '../../dto';
import { FindManyUserService } from '../find-many-user.service';

describe('FindManyUserService Integration Test', () => {
  let service: FindManyUserService;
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
        FindManyUserService,
      ],
    }).compile();

    service = module.get<FindManyUserService>(FindManyUserService);
    userRepository = module.get<UserRepository>(UserRepository);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    let testUsers: User[] = [];

    beforeEach(async () => {
      // 테스트용 사용자 3명 생성
      const user1Entity = User.create({
        email: `test-user-findmany-1@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Test User 1',
      });
      const user1 = (await userRepository.save(user1Entity)) as User;
      testUsers.push(user1);

      const user2Entity = User.create({
        email: `test-user-findmany-2@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.ADMIN,
        name: 'Test User 2',
      });
      const user2 = (await userRepository.save(user2Entity)) as User;
      testUsers.push(user2);

      const user3Entity = User.create({
        email: `test-user-findmany-3@example.com`,
        password: 'hashedPassword123',
        role: USER_ROLE.MEMBER,
        name: 'Test User 3',
      });
      const user3 = (await userRepository.save(user3Entity)) as User;
      testUsers.push(user3);
    });

    afterEach(async () => {
      // 테스트 데이터 정리
      for (const user of testUsers) {
        if (user?.id) {
          await userRepository.deleteOneById(user.id).catch(() => {});
        }
      }
      testUsers = [];
    });

    it('사용자 목록을 실제 데이터베이스에서 조회하고 UserResponse로 변환해야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const result = await service.exec(listOption);

      // 최소한 우리가 만든 3명의 사용자가 포함되어 있어야 함
      expect(result.items.length).toBeGreaterThanOrEqual(3);
      expect(result.total).toBeGreaterThanOrEqual(3);
      expect(result.skip).toBe(0);
      expect(result.limit).toBe(20);

      // 모든 아이템이 UserResponse 인스턴스여야 함
      result.items.forEach((item) => {
        expect(item).toBeInstanceOf(UserResponse);
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('email');
        expect(item).toHaveProperty('role');
        expect(item).not.toHaveProperty('password');
      });

      // 우리가 생성한 사용자들이 포함되어 있는지 확인
      const emails = result.items.map((item) => item.email);
      expect(emails).toContain('test-user-findmany-1@example.com');
      expect(emails).toContain('test-user-findmany-2@example.com');
      expect(emails).toContain('test-user-findmany-3@example.com');
    });

    it('페이지네이션이 실제로 올바르게 적용되어야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 2,
      };

      const result = await service.exec(listOption);

      // limit이 2이므로 최대 2개의 아이템만 반환되어야 함
      expect(result.items.length).toBeLessThanOrEqual(2);
      expect(result.skip).toBe(0);
      expect(result.limit).toBe(2);
      expect(result.total).toBeGreaterThanOrEqual(3); // 전체 개수는 3 이상
    });

    it('skip을 사용한 페이지네이션이 올바르게 동작해야 함', async () => {
      // 첫 페이지
      const firstPage = await service.exec({ skip: 0, limit: 2 });

      // 두 번째 페이지
      const secondPage = await service.exec({ skip: 2, limit: 2 });

      // 두 페이지의 아이템이 다른지 확인
      if (firstPage.items.length > 0 && secondPage.items.length > 0) {
        const firstPageIds = firstPage.items.map((item) => item.id);
        const secondPageIds = secondPage.items.map((item) => item.id);

        // 첫 페이지와 두 번째 페이지의 ID가 겹치지 않아야 함
        secondPageIds.forEach((id) => {
          expect(firstPageIds).not.toContain(id);
        });
      }

      expect(firstPage.skip).toBe(0);
      expect(secondPage.skip).toBe(2);
    });

    it('조회된 모든 사용자가 UserResponse 형식으로 변환되어야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const result = await service.exec(listOption);

      result.items.forEach((item) => {
        expect(item).toBeInstanceOf(UserResponse);
        expect(typeof item.id).toBe('number');
        expect(typeof item.email).toBe('string');
        expect(typeof item.role).toBe('string');
        expect([USER_ROLE.ADMIN, USER_ROLE.MEMBER]).toContain(item.role);
        expect(item).not.toHaveProperty('password');
        expect(item).not.toHaveProperty('createdAt');
        expect(item).not.toHaveProperty('updatedAt');
      });
    });

    it('ListResponse 형식을 올바르게 유지해야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const result = await service.exec(listOption);

      // ListResponse 구조 검증
      expect(result).toHaveProperty('items');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('skip');
      expect(result).toHaveProperty('limit');

      // 타입 검증
      expect(Array.isArray(result.items)).toBe(true);
      expect(typeof result.total).toBe('number');
      expect(typeof result.skip).toBe('number');
      expect(typeof result.limit).toBe('number');

      // 값 검증
      expect(result.total).toBeGreaterThanOrEqual(result.items.length);
      expect(result.skip).toBe(0);
      expect(result.limit).toBe(20);
    });

    it('다양한 skip과 limit 값으로 조회가 가능해야 함', async () => {
      const testCases = [
        { skip: 0, limit: 1 },
        { skip: 1, limit: 1 },
        { skip: 0, limit: 5 },
        { skip: 5, limit: 5 },
      ];

      for (const testCase of testCases) {
        const result = await service.exec(testCase);

        expect(result.skip).toBe(testCase.skip);
        expect(result.limit).toBe(testCase.limit);
        expect(result.items.length).toBeLessThanOrEqual(testCase.limit);
        expect(Array.isArray(result.items)).toBe(true);

        // 각 아이템이 UserResponse 형식인지 확인
        result.items.forEach((item) => {
          expect(item).toBeInstanceOf(UserResponse);
        });
      }
    });

    it('빈 결과도 올바른 ListResponse 형식으로 반환되어야 함', async () => {
      // 매우 큰 skip 값으로 빈 결과 유도
      const listOption: ListOption = {
        skip: 999999,
        limit: 20,
      };

      const result = await service.exec(listOption);

      // 빈 배열이지만 구조는 유지되어야 함
      expect(result).toHaveProperty('items');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('skip');
      expect(result).toHaveProperty('limit');
      expect(Array.isArray(result.items)).toBe(true);
      expect(result.items.length).toBe(0);
      expect(result.skip).toBe(999999);
      expect(result.limit).toBe(20);
    });

    it('생성한 사용자들의 정보가 정확하게 조회되어야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 100,
      };

      const result = await service.exec(listOption);

      // 생성한 사용자 찾기
      const user1 = result.items.find(
        (item) => item.email === 'test-user-findmany-1@example.com',
      );
      const user2 = result.items.find(
        (item) => item.email === 'test-user-findmany-2@example.com',
      );
      const user3 = result.items.find(
        (item) => item.email === 'test-user-findmany-3@example.com',
      );

      // 모든 사용자가 조회되어야 함
      expect(user1).toBeDefined();
      expect(user2).toBeDefined();
      expect(user3).toBeDefined();

      // 각 사용자의 정보가 정확한지 확인
      expect(user1?.name).toBe('Test User 1');
      expect(user1?.role).toBe(USER_ROLE.MEMBER);

      expect(user2?.name).toBe('Test User 2');
      expect(user2?.role).toBe(USER_ROLE.ADMIN);

      expect(user3?.name).toBe('Test User 3');
      expect(user3?.role).toBe(USER_ROLE.MEMBER);
    });
  });
});
