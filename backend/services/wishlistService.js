import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export async function getWishlist(userId) {
  return prisma.wishlist.upsert({
    where: { userId },
    update: {},
    create: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'desc' },
        include: {
          product: { include: { images: { orderBy: { isPrimary: 'desc' }, take: 1 } } }
        }
      }
    }
  });
}

export async function addToWishlist(userId, productId) {
  const wishlist = await prisma.wishlist.upsert({ where: { userId }, update: {}, create: { userId } });
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');

  await prisma.wishlistItem.upsert({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    update: {},
    create: { wishlistId: wishlist.id, productId }
  });

  return getWishlist(userId);
}

export async function removeFromWishlist(userId, productId) {
  const wishlist = await prisma.wishlist.findUnique({ where: { userId } });
  if (!wishlist) return getWishlist(userId);

  await prisma.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, productId } });
  return getWishlist(userId);
}
