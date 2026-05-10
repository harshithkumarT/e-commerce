import { asyncHandler } from '../utils/asyncHandler.js';
import * as wishlistService from '../services/wishlistService.js';

export const get = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user.id);
  res.json({ wishlist });
});

export const add = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.addToWishlist(req.user.id, req.body.productId);
  res.status(201).json({ wishlist });
});

export const remove = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.removeFromWishlist(req.user.id, req.params.productId);
  res.json({ wishlist });
});
