import { Prisma } from '@prisma/client';
import { prisma } from '../models/prisma.js';

export async function getStats() {
  const [ordersCount, paidOrdersCount, revenueAgg, usersCount, productsCount] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: 'PAID' } }),
    prisma.order.aggregate({ where: { paymentStatus: 'PAID' }, _sum: { total: true } }),
    prisma.user.count(),
    prisma.product.count()
  ]);

  return {
    ordersCount,
    paidOrdersCount,
    revenue: Number(revenueAgg._sum.total ?? new Prisma.Decimal(0)),
    usersCount,
    productsCount
  };
}

export async function listUsers(query) {
  const page = Math.max(1, Number(query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
  const skip = (page - 1) * limit;
  const where = {
    ...(query.q
      ? {
          OR: [
            { email: { contains: query.q, mode: 'insensitive' } },
            { name: { contains: query.q, mode: 'insensitive' } }
          ]
        }
      : {})
  };
  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: { id: true, email: true, name: true, role: true, createdAt: true } }),
    prisma.user.count({ where })
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}
