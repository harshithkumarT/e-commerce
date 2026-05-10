import { asyncHandler } from '../utils/asyncHandler.js';
import * as orderService from '../services/orderService.js';

export const checkout = asyncHandler(async (req, res) => {
  const order = await orderService.checkout(req.user.id, req.body);
  res.status(201).json({ order });
});

export const myOrders = asyncHandler(async (req, res) => {
  const items = await orderService.listMyOrders(req.user.id);
  res.json({ items });
});

export const getOrder = asyncHandler(async (req, res) => {
  const item = await orderService.getOrder(req.user.id, req.params.id);
  res.json({ item });
});
