import { Router } from 'express';
import userRoutes from './userRoutes';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User Management Service is running',
    timestamp: new Date().toISOString()
  });
});

router.use('/users', userRoutes);

export default router;