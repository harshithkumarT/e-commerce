import { z } from 'zod';

export const productListQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  featured: z.coerce.boolean().optional(),
  inStock: z.coerce.boolean().optional(),
  sort: z.enum(['newest', 'priceAsc', 'priceDesc', 'nameAsc', 'nameDesc']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional()
});

export const createProductSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(10),
  price: z.coerce.number().positive(),
  compareAtPrice: z.coerce.number().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  sku: z.string().max(80).nullable().optional(),
  isFeatured: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
  categoryId: z.string().uuid()
});

export const updateProductSchema = createProductSchema.partial();

export const addVariantSchema = z.object({
  size: z.string().max(40).nullable().optional(),
  color: z.string().max(40).nullable().optional(),
  sku: z.string().max(80).nullable().optional(),
  price: z.coerce.number().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0).optional()
});
