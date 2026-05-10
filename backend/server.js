import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './models/prisma.js';
import { logger } from './utils/logger.js';
import { mkdir } from 'fs/promises';

async function start() {
  const app = createApp();

  // Ensure local upload directory exists.
  await mkdir(env.uploadDir, { recursive: true });

  // Ensure DB connectivity at startup.
  await prisma.$connect();

  app.listen(env.port, () => {
    logger.info(`API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  logger.error(err);
  process.exit(1);
});
