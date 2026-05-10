import { Prisma } from '@prisma/client';
import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { toSlug } from '../utils/slug.js';
import { parsePagination } from '../utils/pagination.js';

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  sku: true,
  isFeatured: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { isPrimary: 'desc' }, select: { id: true, url: true, alt: true, isPrimary: true } },
  variants: { select: { id: true, size: true, color: true, sku: true, price: true, stock: true } },
  _count: { select: { reviews: true } }
};

export async function listProducts(query) {
  const { page, limit, skip } = parsePagination(query);

  const where = {
    isActive: true,
    ...(query.category
      ? {
          category: {
            OR: [{ id: query.category }, { slug: query.category }]
          }
        }
      : {}),
    ...(query.featured !== undefined ? { isFeatured: query.featured } : {}),
    ...(query.inStock ? { stock: { gt: 0 } } : {}),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined
      ? {
          price: {
            ...(query.minPrice !== undefined ? { gte: new Prisma.Decimal(query.minPrice) } : {}),
            ...(query.maxPrice !== undefined ? { lte: new Prisma.Decimal(query.maxPrice) } : {})
          }
        }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { description: { contains: query.q, mode: 'insensitive' } }
          ]
        }
      : {})
  };

  const orderBy =
    query.sort === 'priceAsc'
      ? { price: 'asc' }
      : query.sort === 'priceDesc'
        ? { price: 'desc' }
        : query.sort === 'nameAsc'
          ? { name: 'asc' }
          : query.sort === 'nameDesc'
            ? { name: 'desc' }
            : { createdAt: 'desc' };

  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, skip, take: limit, select: productSelect }),
    prisma.product.count({ where })
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  };
}

export async function getProductBySlug(slug) {
  const product = await prisma.product.findUnique({ where: { slug }, select: productSelect });
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product not found');
  }
  const ratingAgg = await prisma.review.aggregate({
    where: { productId: product.id },
    _avg: { rating: true },
    _count: { rating: true }
  });
  return {
    ...product,
    rating: {
      average: ratingAgg._avg.rating ?? 0,
      count: ratingAgg._count.rating
    }
  };
}

export async function adminListProducts(query) {
  const { page, limit, skip } = parsePagination(query);
  const where = {
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { slug: { contains: query.q, mode: 'insensitive' } }
          ]
        }
      : {})
  };
  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: productSelect }),
    prisma.product.count({ where })
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function createProduct(data) {
  const slug = toSlug(data.name);
  try {
    return await prisma.product.create({
      data: {
        ...data,
        slug,
        price: new Prisma.Decimal(data.price),
        compareAtPrice: data.compareAtPrice != null ? new Prisma.Decimal(data.compareAtPrice) : null
      },
      select: productSelect
    });
  } catch {
    throw new ApiError(400, 'Unable to create product');
  }
}

export async function updateProduct(id, data) {
  const update = { ...data };
  if (update.name) update.slug = toSlug(update.name);
  if (update.price !== undefined) update.price = new Prisma.Decimal(update.price);
  if (update.compareAtPrice !== undefined) {
    update.compareAtPrice = update.compareAtPrice == null ? null : new Prisma.Decimal(update.compareAtPrice);
  }
  return prisma.product.update({ where: { id }, data: update, select: productSelect });
}

export async function deleteProduct(id) {
  await prisma.product.delete({ where: { id } });
  return true;
}

export async function addProductImage(productId, { url, alt, isPrimary }) {
  if (isPrimary) {
    await prisma.productImage.updateMany({ where: { productId }, data: { isPrimary: false } });
  }
  return prisma.productImage.create({ data: { productId, url, alt, isPrimary: Boolean(isPrimary) } });
}

export async function addVariant(productId, data) {
  const payload = {
    productId,
    size: data.size ?? null,
    color: data.color ?? null,
    sku: data.sku ?? null,
    price: data.price != null ? new Prisma.Decimal(data.price) : null,
    stock: data.stock ?? 0
  };
  return prisma.productVariant.create({ data: payload });
}
