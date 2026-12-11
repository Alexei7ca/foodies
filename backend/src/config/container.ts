import { RequestHandler } from 'express';
import { SignOptions } from 'jsonwebtoken';

import { StorageService } from '../application/ports/storage-service.interface';
import { AuthenticateTokenUseCase } from '../application/use-cases/auth/authenticate-token.use-case';
import { LoginUseCase } from '../application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../application/use-cases/auth/logout.use-case';
import { RegisterUseCase } from '../application/use-cases/auth/register.use-case';
import { GetAreasUseCase } from '../application/use-cases/catalog/get-areas.use-case';
import { GetCategoriesUseCase } from '../application/use-cases/catalog/get-categories.use-case';
import { GetIngredientsUseCase } from '../application/use-cases/catalog/get-ingredients.use-case';
import { GetTestimonialsUseCase } from '../application/use-cases/catalog/get-testimonials.use-case';
import { AddFavoriteUseCase } from '../application/use-cases/favorite/add-favorite.use-case';
import { GetFavoriteRecipesUseCase } from '../application/use-cases/favorite/get-favorite-recipes.use-case';
import { RemoveFavoriteUseCase } from '../application/use-cases/favorite/remove-favorite.use-case';
import { CheckHealthUseCase } from '../application/use-cases/health/check-health.use-case';
import { CreateRecipeUseCase } from '../application/use-cases/recipe/create-recipe.use-case';
import { DeleteRecipeUseCase } from '../application/use-cases/recipe/delete-recipe.use-case';
import { GetPopularRecipesUseCase } from '../application/use-cases/recipe/get-popular-recipes.use-case';
import { GetRecipeByIdUseCase } from '../application/use-cases/recipe/get-recipe-by-id.use-case';
import { GetRecipesUseCase } from '../application/use-cases/recipe/get-recipes.use-case';
import { GetUserRecipesUseCase } from '../application/use-cases/recipe/get-user-recipes.use-case';
import { FollowUserUseCase } from '../application/use-cases/follow/follow-user.use-case';
import { GetFollowersUseCase } from '../application/use-cases/follow/get-followers.use-case';
import { GetFollowingUseCase } from '../application/use-cases/follow/get-following.use-case';
import { UnfollowUserUseCase } from '../application/use-cases/follow/unfollow-user.use-case';
import { GetCurrentUserUseCase } from '../application/use-cases/user/get-current-user.use-case';
import { GetUserProfileUseCase } from '../application/use-cases/user/get-user-profile.use-case';
import { UpdateAvatarUseCase } from '../application/use-cases/user/update-avatar.use-case';

import { prismaClient } from '../infrastructure/database/prisma-client';
import { PrismaCatalogRepository } from '../infrastructure/database/prisma-catalog.repository';
import { PrismaFavoriteRepository } from '../infrastructure/database/prisma-favorite.repository';
import { PrismaFollowerRepository } from '../infrastructure/database/prisma-follower.repository';
import { PrismaHealthRepository } from '../infrastructure/database/prisma-health.repository';
import { PrismaRecipeRepository } from '../infrastructure/database/prisma-recipe.repository';
import { PrismaUserRepository } from '../infrastructure/database/prisma-user.repository';
import { logger } from '../infrastructure/logging/logger';
import { BcryptPasswordHasher } from '../infrastructure/security/bcrypt-password-hasher';
import { HexIdGenerator } from '../infrastructure/security/hex-id-generator';
import { JwtTokenService } from '../infrastructure/security/jwt-token-service';
import { CloudinaryStorageService } from '../infrastructure/storage/cloudinary-storage.service';

import { AuthController } from '../presentation/controllers/auth.controller';
import { CatalogController } from '../presentation/controllers/catalog.controller';
import { FavoriteController } from '../presentation/controllers/favorite.controller';
import { UserController } from '../presentation/controllers/user.controller';
import { UserProfileController } from '../presentation/controllers/user-profile.controller';
import { HealthController } from '../presentation/controllers/health.controller';
import { RecipeController } from '../presentation/controllers/recipe.controller';
import {
  createAuthMiddleware,
  createOptionalAuthMiddleware,
} from '../presentation/middlewares/auth.middleware';

import { ENV } from './env';

export interface AppContainer {
  services: {
    passwordHasher: BcryptPasswordHasher;
    tokenService: JwtTokenService;
    idGenerator: HexIdGenerator;
    storageService: StorageService;
  };
  middlewares: {
    auth: RequestHandler;
    optionalAuth: RequestHandler;
  };
  controllers: {
    health: HealthController;
    auth: AuthController;
    catalog: CatalogController;
    recipe: RecipeController;
    favorite: FavoriteController;
    user: UserController;
    userProfile: UserProfileController;
  };
}

export interface ContainerOverrides {
  storageService?: StorageService;
}

export function createContainer(overrides: ContainerOverrides = {}): AppContainer {
  // Infrastructure adapters
  const healthRepository = new PrismaHealthRepository(prismaClient);
  const userRepository = new PrismaUserRepository(prismaClient);
  const catalogRepository = new PrismaCatalogRepository(prismaClient);
  const recipeRepository = new PrismaRecipeRepository(prismaClient);
  const favoriteRepository = new PrismaFavoriteRepository(prismaClient);
  const followerRepository = new PrismaFollowerRepository(prismaClient);

  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(
    ENV.JWT_SECRET,
    ENV.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  );
  const idGenerator = new HexIdGenerator();
  const storageService =
    overrides.storageService ??
    new CloudinaryStorageService(
      {
        cloudName: ENV.CLOUDINARY_CLOUD_NAME,
        apiKey: ENV.CLOUDINARY_API_KEY,
        apiSecret: ENV.CLOUDINARY_API_SECRET,
      },
      logger,
    );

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

  const recipeUseCases = {
    getRecipes: new GetRecipesUseCase(recipeRepository),
    getRecipeById: new GetRecipeByIdUseCase(recipeRepository),
    getPopularRecipes: new GetPopularRecipesUseCase(recipeRepository),
    createRecipe: new CreateRecipeUseCase(
      recipeRepository,
      catalogRepository,
      storageService,
      idGenerator,
      logger,
    ),
    deleteRecipe: new DeleteRecipeUseCase(recipeRepository, storageService, logger),
    getUserRecipes: new GetUserRecipesUseCase(recipeRepository, userRepository),
  };

  const addFavoriteUseCase = new AddFavoriteUseCase(recipeRepository, favoriteRepository);
  const removeFavoriteUseCase = new RemoveFavoriteUseCase(recipeRepository, favoriteRepository);
  const getFavoriteRecipesUseCase = new GetFavoriteRecipesUseCase(favoriteRepository);
  const getFollowersUseCase = new GetFollowersUseCase(userRepository, followerRepository);
  const getFollowingUseCase = new GetFollowingUseCase(userRepository, followerRepository);
  const followUserUseCase = new FollowUserUseCase(userRepository, followerRepository);
  const unfollowUserUseCase = new UnfollowUserUseCase(userRepository, followerRepository);

  const getCurrentUserUseCase = new GetCurrentUserUseCase(userRepository);
  const getUserProfileUseCase = new GetUserProfileUseCase(userRepository, followerRepository);
  const updateAvatarUseCase = new UpdateAvatarUseCase(
    userRepository,
    storageService,
    idGenerator,
    logger,
  );

  // Presentation middlewares & controllers
  const authMiddleware = createAuthMiddleware(authenticateTokenUseCase);
  const optionalAuthMiddleware = createOptionalAuthMiddleware(authenticateTokenUseCase);
  const healthController = new HealthController(checkHealthUseCase);
  const authController = new AuthController(registerUseCase, loginUseCase, logoutUseCase);
  const catalogController = new CatalogController(
    getCategoriesUseCase,
    getAreasUseCase,
    getIngredientsUseCase,
    getTestimonialsUseCase,
  );
  const recipeController = new RecipeController(recipeUseCases);
  const favoriteController = new FavoriteController(
    addFavoriteUseCase,
    removeFavoriteUseCase,
    getFavoriteRecipesUseCase,
  );

  const followController = new UserController(
    getFollowersUseCase,
    getFollowingUseCase,
    followUserUseCase,
    unfollowUserUseCase,
  );

  const userProfileController = new UserProfileController(
    getCurrentUserUseCase,
    getUserProfileUseCase,
    updateAvatarUseCase,
  );

  return {
    services: {
      passwordHasher,
      tokenService,
      idGenerator,
      storageService,
    },
    middlewares: {
      auth: authMiddleware,
      optionalAuth: optionalAuthMiddleware,
    },
    controllers: {
      health: healthController,
      auth: authController,
      catalog: catalogController,
      recipe: recipeController,
      favorite: favoriteController,
      user: followController,
      userProfile: userProfileController,
    },
  };
}
