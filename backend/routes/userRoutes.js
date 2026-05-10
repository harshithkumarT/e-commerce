import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as userController from '../controllers/userController.js';
import { addressSchema } from '../validators/addressValidators.js';
import { idParamSchema } from '../validators/commonValidators.js';
import { z } from 'zod';

const router = Router();

const profileUpdateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(30).nullable().optional()
});

router.use(requireAuth);

router.get('/me', userController.profile);
router.patch('/me', validate({ body: profileUpdateSchema }), userController.updateProfile);

router.get('/addresses', userController.listAddresses);
router.post('/addresses', validate({ body: addressSchema }), userController.createAddress);
router.put('/addresses/:id', validate({ params: idParamSchema, body: addressSchema.partial() }), userController.updateAddress);
router.delete('/addresses/:id', validate({ params: idParamSchema }), userController.deleteAddress);

export default router;
