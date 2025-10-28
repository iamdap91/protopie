import { Test, TestingModule } from '@nestjs/testing';

import * as bcrypt from 'bcrypt';

import { HashService } from '../hash.service';

jest.mock('bcrypt');

describe('HashService', () => {
  let service: HashService;
  const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HashService],
    }).compile();

    service = module.get<HashService>(HashService);
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('비밀번호를 해싱하여 반환해야 함', async () => {
      const password = 'password1234';
      const hashedPassword = '$2b$10$hashedPasswordExample';

      mockedBcrypt.hash.mockResolvedValue(hashedPassword as never);

      const result = await service.hashPassword(password);

      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(result).toBe(hashedPassword);
    });
  });

  describe('comparePassword', () => {
    it('올바른 비밀번호를 비교하면 true를 반환해야 함', async () => {
      const password = 'password1234';
      const hashedPassword = '$2b$10$hashedPasswordExample';

      mockedBcrypt.compare.mockResolvedValue(true as never);

      const result = await service.comparePassword(password, hashedPassword);

      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(true);
    });

    it('잘못된 비밀번호를 비교하면 false를 반환해야 함', async () => {
      const password = 'wrongPassword';
      const hashedPassword = '$2b$10$hashedPasswordExample';

      mockedBcrypt.compare.mockResolvedValue(false as never);

      const result = await service.comparePassword(password, hashedPassword);

      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).toBe(false);
    });
  });
});
