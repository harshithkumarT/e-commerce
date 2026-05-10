import { PrismaClient } from '@prisma/client';

// Prisma client is a singleton in typical Node.js deployments.
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
});
