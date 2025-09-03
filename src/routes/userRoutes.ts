import { Router } from 'express';
import { UserController } from '../controllers/userController';
import { authenticate } from '../middleware/auth';
import { requireAdmin, requireAdminOrSelf, requireAdminOrSelfBlock } from '../middleware/authorization';
import { ValidationUtils } from '../utils/validation';

const router = Router();

const registerValidation = ValidationUtils.validate([
  { field: 'fullName', required: true, type: 'string', minLength: 2, maxLength: 100 },
  { field: 'dateOfBirth', required: true, type: 'date' },
  { field: 'email', required: true, type: 'email', maxLength: 255 },
  { field: 'password', required: true, type: 'string', minLength: 6 },
  { field: 'role', required: false, type: 'enum', enumValues: ['ADMIN', 'USER'] }
]);

const loginValidation = ValidationUtils.validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string' }
]);

const blockUserValidation = ValidationUtils.validate([
  { field: 'status', required: true, type: 'enum', enumValues: ['ACTIVE', 'INACTIVE'] }
]);

/**
 * @route POST /api/users/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', registerValidation, UserController.register);

/**
 * @route POST /api/users/login
 * @desc Authenticate user and get token
 * @access Public
 */
router.post('/login', loginValidation, UserController.login);

/**
 * @route GET /api/users/:id
 * @desc Get user by ID
 * @access Private (Admin or Self)
 */
router.get('/:id', authenticate, requireAdminOrSelf, UserController.getUserById);

/**
 * @route GET /api/users
 * @desc Get all users with pagination
 * @access Private (Admin only)
 */
router.get('/', authenticate, requireAdmin, UserController.getAllUsers);

/**
 * @route PUT /api/users/:id/block
 * @desc Block/unblock user
 * @access Private (Admin or Self-block)
 */
router.put('/:id/block', authenticate, requireAdminOrSelfBlock, blockUserValidation, UserController.blockUser);

export default router;