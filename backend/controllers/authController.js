import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/authService.js';
import { signAccessToken } from '../utils/jwt.js';
import { env } from '../config/env.js';
import { sendEmail } from '../utils/sendEmail.js';

export const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body);
  const token = signAccessToken(user);
  res.status(201).json({ user, token });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authService.login(req.body);
  const token = signAccessToken(user);
  res.json({ user, token });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { token } = await authService.createPasswordResetToken(req.body.email);

  if (token) {
    const resetUrl = `${env.frontendUrl}/reset-password?token=${token}`;
    await sendEmail({
      to: req.body.email,
      subject: 'Reset your password',
      text: `Reset your password using this link: ${resetUrl}`
    });

    // Dev-friendly response so you can test without SMTP.
    if (!env.isProd) {
      return res.json({ message: 'If the email exists, a reset link was sent.', token, resetUrl });
    }
  }

  res.json({ message: 'If the email exists, a reset link was sent.' });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.json({ message: 'Password reset successful' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
