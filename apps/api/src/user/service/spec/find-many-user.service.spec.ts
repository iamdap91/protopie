import { Test, TestingModule } from '@nestjs/testing';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';

import { ListOption } from '../../../components/type';
import { UserResponse } from '../../dto';
import { FindManyUserService } from '../find-many-user.service';

describe('FindManyUserService', () => {
  let service: FindManyUserService;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUserRepository = {
    list: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindManyUserService,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<FindManyUserService>(FindManyUserService);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const mockUsers: User[] = [
      {
        id: 1,
        email: 'user1@example.com',
        password: 'hashedPassword1',
        role: USER_ROLE.MEMBER,
        name: 'User 1',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-01'),
      },
      {
        id: 2,
        email: 'user2@example.com',
        password: 'hashedPassword2',
        role: USER_ROLE.ADMIN,
        name: 'User 2',
        createdAt: new Date('2025-01-02'),
        updatedAt: new Date('2025-01-02'),
      },
      {
        id: 3,
        email: 'user3@example.com',
        password: 'hashedPassword3',
        role: USER_ROLE.MEMBER,
        name: 'User 3',
        createdAt: new Date('2025-01-03'),
        updatedAt: new Date('2025-01-03'),
      },
    ];

    it('사용자 목록을 성공적으로 조회하고 UserResponse로 변환해야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const mockRepoResponse = {
        items: mockUsers,
        total: 3,
        skip: 0,
        limit: 20,
      };

      userRepository.list.mockResolvedValue(mockRepoResponse);

      const result = await service.exec(listOption);

      expect(userRepository.list).toHaveBeenCalledWith(0, 20);
      expect(result.items).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.skip).toBe(0);
      expect(result.limit).toBe(20);
      expect(result.items[0]).toBeInstanceOf(UserResponse);
      expect(result.items[0].email).toBe('user1@example.com');
      expect(result.items[0]).not.toHaveProperty('password');
    });

    it('페이지네이션이 올바르게 적용되어야 함', async () => {
      const listOption: ListOption = {
        skip: 10,
        limit: 5,
      };

      const mockRepoResponse = {
        items: [mockUsers[0]],
        total: 100,
        skip: 10,
        limit: 5,
      };

      userRepository.list.mockResolvedValue(mockRepoResponse);

      const result = await service.exec(listOption);

      expect(userRepository.list).toHaveBeenCalledWith(10, 5);
      expect(result.skip).toBe(10);
      expect(result.limit).toBe(5);
      expect(result.total).toBe(100);
    });

    it('모든 사용자가 UserResponse로 변환되어야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const mockRepoResponse = {
        items: mockUsers,
        total: 3,
        skip: 0,
        limit: 20,
      };

      userRepository.list.mockResolvedValue(mockRepoResponse);

      const result = await service.exec(listOption);

      result.items.forEach((item, index) => {
        expect(item).toBeInstanceOf(UserResponse);
        expect(item.id).toBe(mockUsers[index].id);
        expect(item.email).toBe(mockUsers[index].email);
        expect(item.role).toBe(mockUsers[index].role);
        expect(item.name).toBe(mockUsers[index].name);
        expect(item).not.toHaveProperty('password');
      });
    });

    it('skip과 limit 파라미터가 정확하게 전달되어야 함', async () => {
      const testCases = [
        { skip: 0, limit: 10 },
        { skip: 20, limit: 50 },
        { skip: 100, limit: 100 },
      ];

      for (const testCase of testCases) {
        const mockRepoResponse = {
          items: [],
          total: 0,
          skip: testCase.skip,
          limit: testCase.limit,
        };

        userRepository.list.mockResolvedValue(mockRepoResponse);

        await service.exec(testCase);

        expect(userRepository.list).toHaveBeenCalledWith(
          testCase.skip,
          testCase.limit,
        );
      }
    });

    it('ListResponse 형식을 유지해야 함', async () => {
      const listOption: ListOption = {
        skip: 0,
        limit: 20,
      };

      const mockRepoResponse = {
        items: mockUsers,
        total: 3,
        skip: 0,
        limit: 20,
      };

      userRepository.list.mockResolvedValue(mockRepoResponse);

      const result = await service.exec(listOption);

      expect(result).toHaveProperty('items');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('skip');
      expect(result).toHaveProperty('limit');
      expect(Array.isArray(result.items)).toBe(true);
      expect(typeof result.total).toBe('number');
      expect(typeof result.skip).toBe('number');
      expect(typeof result.limit).toBe('number');
    });
  });
});
