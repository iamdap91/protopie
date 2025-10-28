import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USER_ROLE, UserRepository, User } from '@libs/infra/postgres';
import { PostgresConfigService, AppConfigModule } from '@libs/shared/config';

import { HashService, JwtService } from '../../../components/auth';
import { SignInBody } from '../../dto';
import { SigninService } from '../signin.service';

describe('SigninService Integration Test', () => {
  let service: SigninService;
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
        SigninService,
      ],
    }).compile();

    service = module.get<SigninService>(SigninService);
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
    let testUser: User;
    const testPassword = 'password1234';

    beforeEach(async () => {
      // 테스트용 사용자 생성 (실제 해시된 비밀번호로)
      const hashedPassword = await hashService.hashPassword(testPassword);
      const testUserEntity = User.create({
        email: `test-signin@example.com`,
        password: hashedPassword,
        role: USER_ROLE.MEMBER,
        name: 'Test Signin User',
      });
      testUser = (await userRepository.save(testUserEntity)) as User;
    });

    afterEach(async () => {
      // 테스트 데이터 정리
      if (testUser?.id) {
        await userRepository.deleteOneById(testUser.id).catch(() => {});
      }
    });

    it('올바른 이메일과 비밀번호로 실제로 로그인하면 토큰을 반환해야 함', async () => {
      const signInBody: SignInBody = {
        email: testUser.email,
        password: testPassword,
      };

      const result = await service.exec(signInBody);

      // 토큰이 반환되어야 함
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(typeof result.accessToken).toBe('string');
      expect(typeof result.refreshToken).toBe('string');
      expect(result.accessToken.length).toBeGreaterThan(0);
      expect(result.refreshToken.length).toBeGreaterThan(0);

      // accessToken 검증
      const accessPayload = jwtService.verifyAccessToken(result.accessToken);
      expect(accessPayload.userId).toBe(testUser.id);
      expect(accessPayload.email).toBe(testUser.email);
      expect(accessPayload.role).toBe(USER_ROLE.MEMBER);
      expect(accessPayload.type).toBe('access');

      // refreshToken 검증
      const refreshPayload = jwtService.verifyRefreshToken(result.refreshToken);
      expect(refreshPayload.userId).toBe(testUser.id);
      expect(refreshPayload.email).toBe(testUser.email);
      expect(refreshPayload.role).toBe(USER_ROLE.MEMBER);
      expect(refreshPayload.type).toBe('refresh');
    });

    it('존재하지 않는 이메일로 로그인하면 NotFoundException을 던져야 함', async () => {
      const signInBody: SignInBody = {
        email: 'nonexistent@example.com',
        password: 'password1234',
      };

      await expect(service.exec(signInBody)).rejects.toThrow(NotFoundException);
      await expect(service.exec(signInBody)).rejects.toThrow(
        '유저가 존재하지 않습니다.',
      );
    });

    it('실제로 비밀번호가 일치하지 않으면 UnauthorizedException을 던져야 함', async () => {
      const signInBody: SignInBody = {
        email: testUser.email,
        password: 'wrongpassword123',
      };

      await expect(service.exec(signInBody)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.exec(signInBody)).rejects.toThrow(
        '인증 정보가 일치하지 않습니다.',
      );
    });
  });
});
