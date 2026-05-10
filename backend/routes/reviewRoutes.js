import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as reviewController from '../controllers/reviewController.js';
import { createReviewSchema } from '../validators/reviewValidators.js';
import { idParamSchema } from '../validators/commonValidators.js';

const router = Router();

router.get('/product/:productId', reviewController.listForProduct);
router.post('/', requireAuth, validate({ body: createReviewSchema }), reviewController.create);
router.delete('/:id', requireAuth, requireRole('ADMIN'), validate({ params: idParamSchema }), reviewController.remove);

export default router;
