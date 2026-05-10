import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createCategorySchema, updateCategorySchema } from '../validators/categoryValidators.js';
import { idParamSchema } from '../validators/commonValidators.js';

const router = Router();

router.get('/', categoryController.list);

router.post('/', requireAuth, requireRole('ADMIN'), validate({ body: createCategorySchema }), categoryController.create);
router.put('/:id', requireAuth, requireRole('ADMIN'), validate({ params: idParamSchema, body: updateCategorySchema }), categoryController.update);
router.delete('/:id', requireAuth, requireRole('ADMIN'), validate({ params: idParamSchema }), categoryController.remove);

export default router;
