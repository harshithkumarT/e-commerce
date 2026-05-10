import { asyncHandler } from '../utils/asyncHandler.js';
import * as adminService from '../services/adminService.js';
import * as orderService from '../services/orderService.js';

export const stats = asyncHandler(async (req, res) => {
  const item = await adminService.getStats();
  res.json({ item });
});

export const users = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  res.json(result);
});

export const orders = asyncHandler(async (req, res) => {
  const result = await orderService.adminListOrders(req.query);
  res.json(result);
});
