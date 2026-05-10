import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

export async function sendEmail({ to, subject, text }) {
  // If SMTP isn't configured, we log the email so local dev still works.
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    logger.info('Email (SMTP not configured):', { to, subject, text });
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass
    }
  });

  await transporter.sendMail({ from: env.emailFrom, to, subject, text });
}
