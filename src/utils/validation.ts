import { Request, Response, NextFunction } from 'express';

export interface ValidationRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'email' | 'date' | 'enum';
  minLength?: number;
  maxLength?: number;
  enumValues?: string[];
  pattern?: RegExp;
}

export class ValidationUtils {
  /**
   * Validate email format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate date format (ISO 8601)
   */
  static isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return !isNaN(date.getTime()) && dateString === date.toISOString().split('T')[0];
  }

  /**
   * Validate password strength
   */
  static isStrongPassword(password: string): { valid: boolean; message?: string } {
    if (password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters long' };
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/(?=.*\d)/.test(password)) {
      return { valid: false, message: 'Password must contain at least one digit' };
    }
    return { valid: true };
  }

  /**
   * Generic validation middleware
   */
  static validate(rules: ValidationRule[]) {
    return (req: Request, res: Response, next: NextFunction) => {
      const errors: string[] = [];

      for (const rule of rules) {
        const value = req.body[rule.field];

        if (rule.required && (value === undefined || value === null || value === '')) {
          errors.push(`${rule.field} is required`);
          continue;
        }

        if (!rule.required && (value === undefined || value === null || value === '')) {
          continue;
        }

        if (rule.type === 'email' && !this.isValidEmail(value)) {
          errors.push(`${rule.field} must be a valid email address`);
        }

        if (rule.type === 'date' && !this.isValidDate(value)) {
          errors.push(`${rule.field} must be a valid date in YYYY-MM-DD format`);
        }

        if (rule.type === 'enum' && rule.enumValues && !rule.enumValues.includes(value)) {
          errors.push(`${rule.field} must be one of: ${rule.enumValues.join(', ')}`);
        }

        if (rule.minLength && value.length < rule.minLength) {
          errors.push(`${rule.field} must be at least ${rule.minLength} characters long`);
        }

        if (rule.maxLength && value.length > rule.maxLength) {
          errors.push(`${rule.field} must be at most ${rule.maxLength} characters long`);
        }

        if (rule.pattern && !rule.pattern.test(value)) {
          errors.push(`${rule.field} format is invalid`);
        }
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors,
        });
      }

      next();
    };
  }
}

export default ValidationUtils;