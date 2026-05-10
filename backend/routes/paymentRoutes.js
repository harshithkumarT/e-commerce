import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as paymentController from '../controllers/paymentController.js';
import { createCheckoutSessionSchema } from '../validators/paymentValidators.js';

const router = Router();

router.post('/webhook', paymentController.stripeWebhook);

router.post(
  '/stripe/create-checkout-session',
  requireAuth,
  validate({ body: createCheckoutSessionSchema }),
  paymentController.createStripeCheckoutSession
);

export default router;
