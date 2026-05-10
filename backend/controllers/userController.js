import { asyncHandler } from '../utils/asyncHandler.js';
import * as userService from '../services/userService.js';

export const profile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  res.json({ user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  res.json({ user });
});

export const listAddresses = asyncHandler(async (req, res) => {
  const items = await userService.listAddresses(req.user.id);
  res.json({ items });
});

export const createAddress = asyncHandler(async (req, res) => {
  const item = await userService.createAddress(req.user.id, req.body);
  res.status(201).json({ item });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const item = await userService.updateAddress(req.user.id, req.params.id, req.body);
  res.json({ item });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  await userService.deleteAddress(req.user.id, req.params.id);
  res.status(204).send();
});
