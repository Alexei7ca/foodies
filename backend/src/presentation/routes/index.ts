import { Router } from 'express';
import { AppContainer } from '../../config/container';
import { createHealthRouter } from './health.routes';

export function createApiRouter(container: AppContainer): Router {
  const router = Router();

  router.use('/health', createHealthRouter(container.controllers.health));

  // Feature modules (Phase 1):
  // router.use('/auth', createAuthRouter(container.controllers.auth));
  // router.use('/users', createUserRouter(container.controllers.user));
  // router.use('/categories', createCategoryRouter(container.controllers.catalog));
  // router.use('/areas', createAreaRouter(container.controllers.catalog));
  // router.use('/ingredients', createIngredientRouter(container.controllers.catalog));
  // router.use('/testimonials', createTestimonialRouter(container.controllers.catalog));
  // router.use('/recipes', createRecipeRouter(container.controllers.recipe));

  return router;
}
