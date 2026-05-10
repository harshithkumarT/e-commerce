import { Prisma } from '@prisma/client';

export function dec(value) {
  // Standardize decimal creation in one place.
  return new Prisma.Decimal(value);
}
