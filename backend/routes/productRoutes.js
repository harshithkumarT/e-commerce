import { Router } from 'express';
import * as productController from '../controllers/productController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { idParamSchema } from '../validators/commonValidators.js';
import {
  productListQuerySchema,
  createProductSchema,
  updateProductSchema,
  addVariantSchema
} from '../validators/productValidators.js';
import { z } from 'zod';

const router = Router();

router.get('/', validate({ query: productListQuerySchema }), productController.list);
router.get('/slug/:slug', productController.getBySlug);

// Admin
router.get('/admin/list', requireAuth, requireRole('ADMIN'), productController.adminList);
router.post('/', requireAuth, requireRole('ADMIN'), validate({ body: createProductSchema }), productController.create);
router.put('/:id', requireAuth, requireRole('ADMIN'), validate({ params: idParamSchema, body: updateProductSchema }), productController.update);
router.delete('/:id', requireAuth, requireRole('ADMIN'), validate({ params: idParamSchema }), productController.remove);

router.post(
  '/:id/images',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamSchema, body: z.object({ alt: z.string().optional(), isPrimary: z.coerce.boolean().optional() }) }),
  upload.single('image'),
  productController.uploadImage
);

router.post(
  '/:id/variants',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamSchema, body: addVariantSchema }),
  productController.addVariant
);

export default router;
