import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as wishlistController from '../controllers/wishlistController.js';
import { z } from 'zod';

const router = Router();

router.use(requireAuth);

router.get('/', wishlistController.get);
router.post('/', validate({ body: z.object({ productId: z.string().uuid() }) }), wishlistController.add);
router.delete('/:productId', wishlistController.remove);

export default router;
