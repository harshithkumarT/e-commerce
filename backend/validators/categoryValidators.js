import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(2).max(80),
  parentId: z.string().uuid().nullable().optional()
});

export const updateCategorySchema = z.object({
  name: z.string().min(2).max(80).optional(),
  parentId: z.string().uuid().nullable().optional()
});
