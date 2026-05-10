import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as orderController from '../controllers/orderController.js';
import { checkoutSchema } from '../validators/orderValidators.js';
import { idParamSchema } from '../validators/commonValidators.js';

const router = Router();

router.use(requireAuth);

router.post('/checkout', validate({ body: checkoutSchema }), orderController.checkout);
router.get('/mine', orderController.myOrders);
router.get('/:id', validate({ params: idParamSchema }), orderController.getOrder);

export default router;
