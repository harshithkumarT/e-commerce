import { Prisma } from '@prisma/client';
import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { clearCart, getCart } from './cartService.js';

export async function checkout(userId, { shippingAddressId, billingAddressId }) {
  const [shipping, billing] = await Promise.all([
    prisma.address.findUnique({ where: { id: shippingAddressId } }),
    prisma.address.findUnique({ where: { id: billingAddressId } })
  ]);
  if (!shipping || shipping.userId !== userId) throw new ApiError(400, 'Invalid shipping address');
  if (!billing || billing.userId !== userId) throw new ApiError(400, 'Invalid billing address');

  const cart = await getCart(userId);
  if (!cart.items.length) throw new ApiError(409, 'Cart is empty');

  // Compute totals based on stored unit prices.
  const subtotal = cart.items.reduce((sum, i) => sum.plus(i.unitPrice.mul(i.quantity)), new Prisma.Decimal(0));
  const tax = new Prisma.Decimal(0);
  const shippingFee = new Prisma.Decimal(0);
  const discount = new Prisma.Decimal(0);
  const total = subtotal.plus(tax).plus(shippingFee).minus(discount);

  // Validate stock at checkout time.
  for (const item of cart.items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product || !product.isActive) throw new ApiError(409, 'A product in your cart is no longer available');
    const variant = item.variantId ? await prisma.productVariant.findUnique({ where: { id: item.variantId } }) : null;
    const available = variant ? variant.stock : product.stock;
    if (item.quantity > available) throw new ApiError(409, `Not enough stock for ${product.name}`);
  }

  const order = await prisma.order.create({
    data: {
      userId,
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      subtotal,
      tax,
      shipping: shippingFee,
      discount,
      total,
      shippingAddressSnapshot: shipping,
      billingAddressSnapshot: billing,
      items: {
        create: cart.items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          totalPrice: i.unitPrice.mul(i.quantity)
        }))
      }
    },
    include: { items: { include: { product: true, variant: true } } }
  });

  await clearCart(userId);

  // Decrement stock (simple implementation; for high concurrency consider transactions/locking).
  for (const item of order.items) {
    if (item.variantId) {
      await prisma.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
    } else {
      await prisma.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
    }
  }

  return order;
}

export async function listMyOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          product: { include: { images: { orderBy: { isPrimary: 'desc' }, take: 1 } } },
          variant: true
        }
      },
      payment: true
    }
  });
}

export async function getOrder(userId, orderId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true, variant: true } }, payment: true }
  });
  if (!order || order.userId !== userId) throw new ApiError(404, 'Order not found');
  return order;
}

export async function adminListOrders(query) {
  const page = Math.max(1, Number(query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit ?? 20)));
  const skip = (page - 1) * limit;
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q
      ? {
          user: {
            OR: [
              { email: { contains: query.q, mode: 'insensitive' } },
              { name: { contains: query.q, mode: 'insensitive' } }
            ]
          }
        }
      : {})
  };

  const [items, total] = await Promise.all([
    prisma.order.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, include: { user: true, payment: true } }),
    prisma.order.count({ where })
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}
