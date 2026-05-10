import { asyncHandler } from '../utils/asyncHandler.js';
import * as paymentService from '../services/paymentService.js';

export const createStripeCheckoutSession = asyncHandler(async (req, res) => {
  const session = await paymentService.createStripeCheckoutSession(req.user.id, req.body.orderId);
  res.status(201).json(session);
});

export const stripeWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const result = await paymentService.handleStripeWebhook(req.body, signature);
  res.json(result);
});
