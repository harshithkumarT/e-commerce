import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

export async function getProfile(userId) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true }
  });
}

export async function updateProfile(userId, { name, phone }) {
  return prisma.user.update({
    where: { id: userId },
    data: { ...(name ? { name } : {}), ...(phone !== undefined ? { phone } : {}) },
    select: { id: true, email: true, name: true, phone: true, role: true }
  });
}

export async function listAddresses(userId) {
  return prisma.address.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
}

export async function createAddress(userId, data) {
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }
  return prisma.address.create({ data: { userId, ...data, label: data.label ?? null, line2: data.line2 ?? null, state: data.state ?? null } });
}

export async function updateAddress(userId, addressId, data) {
  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) throw new ApiError(404, 'Address not found');
  if (data.isDefault) {
    await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
  }
  return prisma.address.update({ where: { id: addressId }, data: { ...data, label: data.label ?? undefined, line2: data.line2 ?? undefined, state: data.state ?? undefined } });
}

export async function deleteAddress(userId, addressId) {
  const address = await prisma.address.findUnique({ where: { id: addressId } });
  if (!address || address.userId !== userId) throw new ApiError(404, 'Address not found');
  await prisma.address.delete({ where: { id: addressId } });
  return true;
}
