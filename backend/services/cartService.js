import { Prisma } from '@prisma/client';
import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export async function getCart(userId) {
  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'desc' },
        include: {
          product: { include: { images: { orderBy: { isPrimary: 'desc' }, take: 1 } } },
          variant: true
        }
      }
    }
  });
  return cart;
}

export async function addToCart(userId, { productId, variantId, quantity }) {
  const cart = await prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');

  let variant = null;
  if (variantId) {
    variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant || variant.productId !== productId) throw new ApiError(400, 'Invalid variant');
  }

  const availableStock = variant ? variant.stock : product.stock;
  if (availableStock <= 0) throw new ApiError(409, 'Out of stock');
  if (quantity > availableStock) throw new ApiError(409, 'Not enough stock');

  const unitPrice = new Prisma.Decimal(variant?.price ?? product.price);

  const existing = variantId
    ? await prisma.cartItem.findUnique({
        where: { cartId_productId_variantId: { cartId: cart.id, productId, variantId } }
      })
    : await prisma.cartItem.findFirst({
        where: { cartId: cart.id, productId, variantId: null }
      });

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > availableStock) throw new ApiError(409, 'Not enough stock');
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId: variantId ?? null,
        quantity,
        unitPrice
      }
    });
  }

  return getCart(userId);
}

export async function updateCartItem(userId, cartItemId, { quantity }) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
  if (!item || item.cartId !== cart.id) throw new ApiError(404, 'Cart item not found');

  const product = await prisma.product.findUnique({ where: { id: item.productId } });
  const variant = item.variantId ? await prisma.productVariant.findUnique({ where: { id: item.variantId } }) : null;
  const availableStock = variant ? variant.stock : product?.stock ?? 0;
  if (quantity > availableStock) throw new ApiError(409, 'Not enough stock');

  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
  return getCart(userId);
}

export async function removeCartItem(userId, cartItemId) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
  if (!item || item.cartId !== cart.id) throw new ApiError(404, 'Cart item not found');
  await prisma.cartItem.delete({ where: { id: cartItemId } });
  return getCart(userId);
}

export async function clearCart(userId) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}
