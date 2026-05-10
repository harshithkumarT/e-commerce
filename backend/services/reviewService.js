import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export async function listProductReviews(productId) {
  return prisma.review.findMany({
    where: { productId },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, name: true } } }
  });
}

export async function createReview(userId, data) {
  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');

  try {
    return await prisma.review.create({
      data: {
        userId,
        productId: data.productId,
        rating: data.rating,
        title: data.title ?? null,
        comment: data.comment ?? null
      }
    });
  } catch {
    throw new ApiError(409, 'You have already reviewed this product');
  }
}

export async function deleteReview(reviewId) {
  await prisma.review.delete({ where: { id: reviewId } });
  return true;
}
