import { asyncHandler } from '../utils/asyncHandler.js';
import * as cartService from '../services/cartService.js';

export const get = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  res.json({ cart });
});

export const add = asyncHandler(async (req, res) => {
  const cart = await cartService.addToCart(req.user.id, req.body);
  res.status(201).json({ cart });
});

export const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateCartItem(req.user.id, req.params.id, req.body);
  res.json({ cart });
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(req.user.id, req.params.id);
  res.json({ cart });
});
