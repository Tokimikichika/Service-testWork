import { Request, Response } from 'express';
import { prisma } from '../utils/database';
import { AuthUtils } from '../utils/auth';
import { ValidationUtils } from '../utils/validation';
import { CreateUserRequest, LoginRequest, LoginResponse, UserResponse } from '../types';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    status: string;
  };
}

export class UserController {
  /**
   * Register a new user
   * POST /api/users/register
   */
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { fullName, dateOfBirth, email, password, role = 'USER' }: CreateUserRequest = req.body;

      const existingUser = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
        return;
      }

      const passwordValidation = ValidationUtils.isStrongPassword(password);
      if (!passwordValidation.valid) {
        res.status(400).json({
          success: false,
          message: passwordValidation.message
        });
        return;
      }

      const hashedPassword = await AuthUtils.hashPassword(password);

      const user = await prisma.user.create({
        data: {
          fullName,
          dateOfBirth: new Date(dateOfBirth),
          email: email.toLowerCase(),
          password: hashedPassword,
          role: role as 'ADMIN' | 'USER',
          status: 'ACTIVE'
        },
        select: {
          id: true,
          fullName: true,
          dateOfBirth: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      const userResponse: UserResponse = {
        id: user.id,
        fullName: user.fullName,
        dateOfBirth: user.dateOfBirth.toISOString().split('T')[0],
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      };

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: userResponse
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Authenticate user and return JWT token
   * POST /api/users/login
   */
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginRequest = req.body;

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
        return;
      }

      if (user.status !== 'ACTIVE') {
        res.status(401).json({
          success: false,
          message: 'Account is inactive'
        });
        return;
      }

      const isPasswordValid = await AuthUtils.comparePassword(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
        return;
      }

      const token = AuthUtils.generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      const loginResponse: LoginResponse = {
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status
        }
      };

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: loginResponse
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get user by ID (admin or self only)
   * GET /api/users/:id
   */
  static async getUserById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          fullName: true,
          dateOfBirth: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      const userResponse: UserResponse = {
        id: user.id,
        fullName: user.fullName,
        dateOfBirth: user.dateOfBirth.toISOString().split('T')[0],
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      };

      res.status(200).json({
        success: true,
        data: userResponse
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Get all users (admin only)
   * GET /api/users
   */
  static async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          skip,
          take: limit,
          select: {
            id: true,
            fullName: true,
            dateOfBirth: true,
            email: true,
            role: true,
            status: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        }),
        prisma.user.count()
      ]);

      const userResponses: UserResponse[] = users.map(user => ({
        id: user.id,
        fullName: user.fullName,
        dateOfBirth: user.dateOfBirth.toISOString().split('T')[0],
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      }));

      res.status(200).json({
        success: true,
        data: {
          users: userResponses,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Block/unblock user (admin or self-block only)
   * PUT /api/users/:id/block
   */
  static async blockUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body; // 'ACTIVE' or 'INACTIVE'

      if (!status || !['ACTIVE', 'INACTIVE'].includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid status. Must be ACTIVE or INACTIVE'
        });
        return;
      }

      const user = await prisma.user.findUnique({
        where: { id }
      });

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        });
        return;
      }

      // Update user status
      const updatedUser = await prisma.user.update({
        where: { id },
        data: { status: status as 'ACTIVE' | 'INACTIVE' },
        select: {
          id: true,
          fullName: true,
          dateOfBirth: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      const userResponse: UserResponse = {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        dateOfBirth: updatedUser.dateOfBirth.toISOString().split('T')[0],
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        createdAt: updatedUser.createdAt.toISOString(),
        updatedAt: updatedUser.updatedAt.toISOString()
      };

      res.status(200).json({
        success: true,
        message: `User ${status === 'ACTIVE' ? 'activated' : 'blocked'} successfully`,
        data: userResponse
      });
    } catch (error) {
      console.error('Block user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

export default UserController;