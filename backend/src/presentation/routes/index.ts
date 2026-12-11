import { Router } from 'express';
import { AppContainer } from '../../config/container';
import { createAuthRouter } from './auth.routes';
import {
  createAreasRouter,
  createCategoriesRouter,
  createIngredientsRouter,
  createTestimonialsRouter,
} from './catalog.routes';
import { createHealthRouter } from './health.routes';
import { createRecipeRouter } from './recipe.routes';
import { createUserRouter } from './user.routes';

export function createApiRouter(container: AppContainer): Router {
  const router = Router();

  router.use('/health', createHealthRouter(container.controllers.health));
  router.use('/auth', createAuthRouter(container.controllers.auth, container.middlewares.auth));
  router.use('/categories', createCategoriesRouter(container.controllers.catalog));
  router.use('/areas', createAreasRouter(container.controllers.catalog));
  router.use('/ingredients', createIngredientsRouter(container.controllers.catalog));
  router.use('/testimonials', createTestimonialsRouter(container.controllers.catalog));
  router.use(
    '/recipes',
    createRecipeRouter({
      recipeController: container.controllers.recipe,
      favoriteController: container.controllers.favorite,
      authMiddleware: container.middlewares.auth,
      optionalAuthMiddleware: container.middlewares.optionalAuth,
    }),
  );

  // Upcoming Phase 1 modules (team backlog):
  router.use(
    '/users',
    createUserRouter({
      userController: container.controllers.user,
      profileController: container.controllers.userProfile,
      authMiddleware: container.middlewares.auth,
    }),
  );

  return router;
}
