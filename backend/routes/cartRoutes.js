import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as cartController from '../controllers/cartController.js';
import { addToCartSchema, updateCartItemSchema } from '../validators/cartValidators.js';
import { idParamSchema } from '../validators/commonValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', cartController.get);
router.post('/items', validate({ body: addToCartSchema }), cartController.add);
router.patch('/items/:id', validate({ params: idParamSchema, body: updateCartItemSchema }), cartController.updateItem);
router.delete('/items/:id', validate({ params: idParamSchema }), cartController.removeItem);

export default router;
