import { AuthUtils } from '../utils/auth';
import { ValidationUtils } from '../utils/validation';

describe('AuthUtils', () => {
  describe('hashPassword', () => {
    it('should hash a password', async () => {
      const password = 'testpassword123';
      const hashedPassword = await AuthUtils.hashPassword(password);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });
  });

  describe('comparePassword', () => {
    it('should validate correct password', async () => {
      const password = 'testpassword123';
      const hashedPassword = await AuthUtils.hashPassword(password);
      const isValid = await AuthUtils.comparePassword(password, hashedPassword);
      
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hashedPassword = await AuthUtils.hashPassword(password);
      const isValid = await AuthUtils.comparePassword(wrongPassword, hashedPassword);
      
      expect(isValid).toBe(false);
    });
  });

  describe('JWT Token', () => {
    it('should generate and verify a token', () => {
      const payload = {
        id: 'test-id',
        email: 'test@example.com',
        role: 'USER'
      };

      const token = AuthUtils.generateToken(payload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const decoded = AuthUtils.verifyToken(token);
      expect(decoded).toBeTruthy();
      expect(decoded?.id).toBe(payload.id);
      expect(decoded?.email).toBe(payload.email);
      expect(decoded?.role).toBe(payload.role);
    });

    it('should reject invalid token', () => {
      const invalidToken = 'invalid.token.here';
      const decoded = AuthUtils.verifyToken(invalidToken);
      
      expect(decoded).toBeNull();
    });
  });
});

describe('ValidationUtils', () => {
  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'admin@localhost.dev'
      ];

      validEmails.forEach(email => {
        expect(ValidationUtils.isValidEmail(email)).toBe(true);
      });
    });

    it('should reject invalid email formats', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user.name',
        ''
      ];

      invalidEmails.forEach(email => {
        expect(ValidationUtils.isValidEmail(email)).toBe(false);
      });
    });
  });

  describe('isValidDate', () => {
    it('should validate correct date formats', () => {
      const validDates = [
        '2023-01-01',
        '1990-12-31',
        '2000-06-15'
      ];

      validDates.forEach(date => {
        expect(ValidationUtils.isValidDate(date)).toBe(true);
      });
    });

    it('should reject invalid date formats', () => {
      const invalidDates = [
        '2023-13-01', // Invalid month
        '2023-01-32', // Invalid day
        'invalid-date',
        '2023/01/01', // Wrong format
        ''
      ];

      invalidDates.forEach(date => {
        expect(ValidationUtils.isValidDate(date)).toBe(false);
      });
    });
  });

  describe('isStrongPassword', () => {
    it('should validate strong passwords', () => {
      const strongPasswords = [
        'Password123',
        'MyStr0ngP@ss',
        'Complex1Password'
      ];

      strongPasswords.forEach(password => {
        const result = ValidationUtils.isStrongPassword(password);
        expect(result.valid).toBe(true);
      });
    });

    it('should reject weak passwords', () => {
      const weakPasswords = [
        'pass', // Too short
        'password', // No uppercase, no digit
        'PASSWORD', // No lowercase, no digit
        '12345678', // No letters
        'Password' // No digit
      ];

      weakPasswords.forEach(password => {
        const result = ValidationUtils.isStrongPassword(password);
        expect(result.valid).toBe(false);
        expect(result.message).toBeDefined();
      });
    });
  });
});