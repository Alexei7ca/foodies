import { RequestHandler } from 'express';
import { SignOptions } from 'jsonwebtoken';
import { AuthenticateTokenUseCase } from '../application/use-cases/auth/authenticate-token.use-case';
import { LoginUseCase } from '../application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from '../application/use-cases/auth/register.use-case';
import { GetAreasUseCase } from '../application/use-cases/catalog/get-areas.use-case';
import { GetCategoriesUseCase } from '../application/use-cases/catalog/get-categories.use-case';
import { GetIngredientsUseCase } from '../application/use-cases/catalog/get-ingredients.use-case';
import { GetTestimonialsUseCase } from '../application/use-cases/catalog/get-testimonials.use-case';
import { CheckHealthUseCase } from '../application/use-cases/health/check-health.use-case';
import { prismaClient } from '../infrastructure/database/prisma-client';
import { PrismaCatalogRepository } from '../infrastructure/database/prisma-catalog.repository';
import { PrismaHealthRepository } from '../infrastructure/database/prisma-health.repository';
import { PrismaUserRepository } from '../infrastructure/database/prisma-user.repository';
import { BcryptPasswordHasher } from '../infrastructure/security/bcrypt-password-hasher';
import { HexIdGenerator } from '../infrastructure/security/hex-id-generator';
import { JwtTokenService } from '../infrastructure/security/jwt-token-service';
import { AuthController } from '../presentation/controllers/auth.controller';
import { CatalogController } from '../presentation/controllers/catalog.controller';
import { HealthController } from '../presentation/controllers/health.controller';
import { createAuthMiddleware } from '../presentation/middlewares/auth.middleware';
import { ENV } from './env';

export interface AppContainer {
  services: {
    passwordHasher: BcryptPasswordHasher;
    tokenService: JwtTokenService;
    idGenerator: HexIdGenerator;
  };
  middlewares: {
    auth: RequestHandler;
  };
  controllers: {
    health: HealthController;
    auth: AuthController;
    catalog: CatalogController;
  };
}

export function createContainer(): AppContainer {
  // Infrastructure adapters
  const healthRepository = new PrismaHealthRepository(prismaClient);
  const userRepository = new PrismaUserRepository(prismaClient);
  const catalogRepository = new PrismaCatalogRepository(prismaClient);

  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(
    ENV.JWT_SECRET,
    ENV.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  );
  const idGenerator = new HexIdGenerator();

  // Application use cases
  const checkHealthUseCase = new CheckHealthUseCase(healthRepository);
  const registerUseCase = new RegisterUseCase(
    userRepository,
    passwordHasher,
    tokenService,
    idGenerator,
  );
  const loginUseCase = new LoginUseCase(userRepository, passwordHasher, tokenService);
  const logoutUseCase = new LogoutUseCase(userRepository);
  const authenticateTokenUseCase = new AuthenticateTokenUseCase(userRepository, tokenService);

  const getCategoriesUseCase = new GetCategoriesUseCase(catalogRepository);
  const getAreasUseCase = new GetAreasUseCase(catalogRepository);
  const getIngredientsUseCase = new GetIngredientsUseCase(catalogRepository);
  const getTestimonialsUseCase = new GetTestimonialsUseCase(catalogRepository);

  // Presentation middlewares & controllers
  const authMiddleware = createAuthMiddleware(authenticateTokenUseCase);
  const healthController = new HealthController(checkHealthUseCase);
  const authController = new AuthController(registerUseCase, loginUseCase, logoutUseCase);
  const catalogController = new CatalogController(
    getCategoriesUseCase,
    getAreasUseCase,
    getIngredientsUseCase,
    getTestimonialsUseCase,
  );

  return {
    services: {
      passwordHasher,
      tokenService,
      idGenerator,
    },
    middlewares: {
      auth: authMiddleware,
    },
    controllers: {
      health: healthController,
      auth: authController,
      catalog: catalogController,
    },
  };
}
