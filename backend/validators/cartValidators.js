import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(50)
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(50)
});
