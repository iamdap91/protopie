import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { PostgresConfigService, AppConfigModule } from '@libs/shared/config';

import { HashService, JwtService } from '../../../components/auth';
import { SignUpBody } from '../../dto';
import { SignupService } from '../signup.service';

describe('SignupService Integration Test', () => {
  let service: SignupService;
  let userRepository: UserRepository;
  let hashService: HashService;
  let jwtService: JwtService;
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
        HashService,
        JwtService,
        SignupService,
      ],
    }).compile();

    service = module.get<SignupService>(SignupService);
    userRepository = module.get<UserRepository>(UserRepository);
    hashService = module.get<HashService>(HashService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterAll(async () => {
    await module.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('exec', () => {
    const createdUserIds: number[] = [];

    afterEach(async () => {
      // 테스트 중 생성된 모든 사용자 정리
      for (const userId of createdUserIds) {
        await userRepository.deleteOneById(userId).catch(() => {});
      }
      createdUserIds.length = 0;
    });

    it('새로운 사용자를 실제로 데이터베이스에 생성하고 토큰을 반환해야 함', async () => {
      const signUpBody: SignUpBody = {
        email: `test-signup-${Date.now()}@example.com`,
        password: 'password1234',
        name: 'Test User',
        role: USER_ROLE.MEMBER,
      };

      const result = await service.exec(signUpBody);

      // 토큰이 반환되어야 함
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');

      // 토큰 검증
      const accessPayload = jwtService.verifyAccessToken(result.accessToken);
      expect(accessPayload.email).toBe(signUpBody.email);
      expect(accessPayload.role).toBe(USER_ROLE.MEMBER);
      expect(accessPayload.type).toBe('access');

      // 실제로 데이터베이스에 사용자가 생성되었는지 확인
      const createdUser = await userRepository.findOneByEmail(signUpBody.email);
      expect(createdUser).not.toBeNull();
      expect(createdUser?.email).toBe(signUpBody.email);
      expect(createdUser?.name).toBe(signUpBody.name);
      expect(createdUser?.role).toBe(USER_ROLE.MEMBER);

      // 비밀번호가 해시되어 저장되었는지 확인
      expect(createdUser?.password).not.toBe(signUpBody.password);
      const isPasswordHashed = await hashService.comparePassword(
        signUpBody.password,
        createdUser!.password,
      );
      expect(isPasswordHashed).toBe(true);

      if (createdUser) createdUserIds.push(createdUser.id);
    });

    it('이름 없이도 사용자를 생성할 수 있어야 함 (optional)', async () => {
      const signUpBody: SignUpBody = {
        email: `noname-signup-${Date.now()}@example.com`,
        password: 'password1234',
        role: USER_ROLE.MEMBER,
      };

      const result = await service.exec(signUpBody);

      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');

      // 데이터베이스에서 확인
      const createdUser = await userRepository.findOneByEmail(signUpBody.email);
      expect(createdUser).not.toBeNull();
      // name은 optional이므로 null 또는 undefined일 수 있음
      expect(createdUser?.name).toBeFalsy();

      if (createdUser) createdUserIds.push(createdUser.id);
    });

    it('이미 존재하는 이메일로 가입하면 ForbiddenException을 던져야 함', async () => {
      const email = `duplicate-signup-${Date.now()}@example.com`;

      // 첫 번째 사용자 생성
      const firstSignUp: SignUpBody = {
        email,
        password: 'password1234',
        name: 'First User',
        role: USER_ROLE.MEMBER,
      };

      await service.exec(firstSignUp);
      const firstUser = await userRepository.findOneByEmail(email);
      if (firstUser) createdUserIds.push(firstUser.id);

      // 같은 이메일로 두 번째 가입 시도
      const secondSignUp: SignUpBody = {
        email,
        password: 'differentpass123',
        name: 'Second User',
        role: USER_ROLE.MEMBER,
      };

      await expect(service.exec(secondSignUp)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(service.exec(secondSignUp)).rejects.toThrow(
        '이메일이 사용중입니다.',
      );

      // 첫 번째 사용자만 존재하는지 확인
      const allUsers = await userRepository.list(0, 1000);
      const duplicateUsers = allUsers.items.filter((u) => u.email === email);
      expect(duplicateUsers.length).toBe(1);
    });

    it('비밀번호가 실제로 bcrypt로 해시되어 저장되어야 함', async () => {
      const plainPassword = 'mySecurePassword123';
      const signUpBody: SignUpBody = {
        email: `hash-test-${Date.now()}@example.com`,
        password: plainPassword,
        name: 'Hash Test User',
        role: USER_ROLE.MEMBER,
      };

      await service.exec(signUpBody);

      const createdUser = await userRepository.findOneByEmail(signUpBody.email);
      expect(createdUser).not.toBeNull();

      // 저장된 비밀번호는 평문이 아니어야 함
      expect(createdUser?.password).not.toBe(plainPassword);

      // bcrypt 해시 형식인지 확인 ($2b$로 시작)
      expect(createdUser?.password).toMatch(/^\$2[aby]\$/);

      // 실제로 비밀번호 검증이 가능한지 확인
      const isValid = await hashService.comparePassword(
        plainPassword,
        createdUser!.password,
      );
      expect(isValid).toBe(true);

      // 틀린 비밀번호는 실패해야 함
      const isInvalid = await hashService.comparePassword(
        'wrongPassword',
        createdUser!.password,
      );
      expect(isInvalid).toBe(false);

      if (createdUser) createdUserIds.push(createdUser.id);
    });
  });
});
