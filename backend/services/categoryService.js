import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { toSlug } from '../utils/slug.js';

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' }
  });
}

export async function createCategory({ name, parentId }) {
  const slug = toSlug(name);
  try {
    return await prisma.category.create({ data: { name, slug, parentId: parentId ?? null } });
  } catch (e) {
    throw new ApiError(400, 'Unable to create category');
  }
}

export async function updateCategory(id, data) {
  const update = { ...data };
  if (update.name) update.slug = toSlug(update.name);
  return prisma.category.update({ where: { id }, data: update });
}

export async function deleteCategory(id) {
  // Prevent deleting categories with products.
  const productsCount = await prisma.product.count({ where: { categoryId: id } });
  if (productsCount > 0) {
    throw new ApiError(409, 'Category has products; move them first');
  }
  await prisma.category.delete({ where: { id } });
  return true;
}
