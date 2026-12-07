import { createApp } from './app';
import { ENV } from './config/env';
import { prismaClient } from './infrastructure/database/prisma-client';
import { logger } from './infrastructure/logging/logger';

async function startServer(): Promise<void> {
  await prismaClient.$connect();
  logger.info('Connected to PostgreSQL');

  const app = createApp();
  const server = app.listen(ENV.PORT, () => {
    logger.info(`Foodies API running on http://localhost:${ENV.PORT}`);
    logger.info(`Swagger docs available at http://localhost:${ENV.PORT}/api/docs`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prismaClient.$disconnect();
      logger.info('Database disconnected. Exiting.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
