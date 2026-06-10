import { hashPassword, comparePasswords } from '@/lib/auth/password';

describe('Password utilities', () => {
  const plainPassword = 'SecureP@ss123';

  describe('hashPassword', () => {
    it('should return a bcrypt hash string', async () => {
      const hash = await hashPassword(plainPassword);
      expect(typeof hash).toBe('string');
      expect(hash).not.toBe(plainPassword);
      // bcrypt hashes start with $2a$ or $2b$
      expect(hash).toMatch(/^\$2[ab]\$/);
    });

    it('should produce different hashes for the same password (unique salt)', async () => {
      const hash1 = await hashPassword(plainPassword);
      const hash2 = await hashPassword(plainPassword);
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePasswords', () => {
    it('should return true for correct password', async () => {
      const hash = await hashPassword(plainPassword);
      const result = await comparePasswords(plainPassword, hash);
      expect(result).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const hash = await hashPassword(plainPassword);
      const result = await comparePasswords('WrongPassword', hash);
      expect(result).toBe(false);
    });

    it('should return false for empty password', async () => {
      const hash = await hashPassword(plainPassword);
      const result = await comparePasswords('', hash);
      expect(result).toBe(false);
    });
  });
});
