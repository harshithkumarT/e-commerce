import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().max(50).nullable().optional(),
  line1: z.string().min(2).max(120),
  line2: z.string().max(120).nullable().optional(),
  city: z.string().min(2).max(80),
  state: z.string().max(80).nullable().optional(),
  postalCode: z.string().min(2).max(20),
  country: z.string().min(2).max(80),
  isDefault: z.coerce.boolean().optional()
});
