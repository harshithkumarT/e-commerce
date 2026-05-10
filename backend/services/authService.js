import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../models/prisma.js';
import { ApiError } from '../utils/ApiError.js';

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function register({ email, password, name }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'Email already in use');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name, role: 'USER' },
    select: { id: true, email: true, name: true, role: true }
  });
  await prisma.cart.create({ data: { userId: user.id } });
  await prisma.wishlist.create({ data: { userId: user.id } });
  return user;
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new ApiError(401, 'Invalid credentials');
  }
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

/**
 * Generates a reset token, stores its hash, and returns the raw token.
 * In production you typically email the raw token to the user.
 */
export async function createPasswordResetToken(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Do not leak user existence.
    return { token: null };
  }
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt }
  });
  return { token };
}

export async function resetPassword({ token, password }) {
  const tokenHash = hashToken(token);
  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() }
    }
  });
  if (!user) {
    throw new ApiError(400, 'Invalid or expired token');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null
    }
  });
  return true;
}
