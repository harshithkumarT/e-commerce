import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import * as adminController from '../controllers/adminController.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/stats', adminController.stats);
router.get('/users', adminController.users);
router.get('/orders', adminController.orders);

export default router;
