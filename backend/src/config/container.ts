import { SignOptions } from 'jsonwebtoken';
import { CheckHealthUseCase } from '../application/use-cases/health/check-health.use-case';
import { prismaClient } from '../infrastructure/database/prisma-client';
import { PrismaHealthRepository } from '../infrastructure/database/prisma-health.repository';
import { BcryptPasswordHasher } from '../infrastructure/security/bcrypt-password-hasher';
import { HexIdGenerator } from '../infrastructure/security/hex-id-generator';
import { JwtTokenService } from '../infrastructure/security/jwt-token-service';
import { HealthController } from '../presentation/controllers/health.controller';
import { ENV } from './env';

export interface AppContainer {
  services: {
    passwordHasher: BcryptPasswordHasher;
    tokenService: JwtTokenService;
    idGenerator: HexIdGenerator;
  };
  controllers: {
    health: HealthController;
  };
}

export function createContainer(): AppContainer {
  // Infrastructure adapters
  const healthRepository = new PrismaHealthRepository(prismaClient);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(
    ENV.JWT_SECRET,
    ENV.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  );
  const idGenerator = new HexIdGenerator();

  // Application use cases
  const checkHealthUseCase = new CheckHealthUseCase(healthRepository);

  // Presentation controllers
  const healthController = new HealthController(checkHealthUseCase);

  return {
    services: {
      passwordHasher,
      tokenService,
      idGenerator,
    },
    controllers: {
      health: healthController,
    },
  };
}
