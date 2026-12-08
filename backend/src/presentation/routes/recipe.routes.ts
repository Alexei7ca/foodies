import { Router } from 'express';
import { RecipeController } from '../controllers/recipe.controller';
import { validateRequest } from '../middlewares/validate-request.middleware';
import {
  listRecipesRequestSchema,
  popularRecipesRequestSchema,
  recipeIdRequestSchema,
} from '../validators/recipe.validator';

export function createRecipeRouter(recipeController: RecipeController): Router {
  const router = Router();

  router.get('/', validateRequest(listRecipesRequestSchema), recipeController.getRecipes);

  router.get(
    '/popular',
    validateRequest(popularRecipesRequestSchema),
    recipeController.getPopularRecipes,
  );

  router.get('/:id', validateRequest(recipeIdRequestSchema), recipeController.getRecipeById);

  return router;
}
