import { asyncHandler } from '../utils/asyncHandler.js';
import * as reviewService from '../services/reviewService.js';

export const listForProduct = asyncHandler(async (req, res) => {
  const items = await reviewService.listProductReviews(req.params.productId);
  res.json({ items });
});

export const create = asyncHandler(async (req, res) => {
  const item = await reviewService.createReview(req.user.id, req.body);
  res.status(201).json({ item });
});

export const remove = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.params.id);
  res.status(204).send();
});
