import { RequestHandler, Router } from 'express';
import { FavoriteController } from '../controllers/favorite.controller';
import { RecipeController } from '../controllers/recipe.controller';
import { RECIPE_IMAGE_FIELD } from '../constants/upload.constants';
import { createImageUploadMiddleware } from '../middlewares/upload-image.middleware';
import {
  createRecipeRequest,
  listRecipesRequest,
  paginationRequest,
  popularRecipesRequest,
  recipeIdRequest,
  userRecipesRequest,
} from '../validators/recipe.validator';

export interface RecipeRouterDependencies {
  recipeController: RecipeController;
  favoriteController: FavoriteController;
  authMiddleware: RequestHandler;
  optionalAuthMiddleware: RequestHandler;
}

export function createRecipeRouter({
  recipeController,
  favoriteController,
  authMiddleware,
  optionalAuthMiddleware,
}: RecipeRouterDependencies): Router {
  const router = Router();

  router.get(
    '/',
    optionalAuthMiddleware,
    listRecipesRequest.middleware,
    recipeController.getRecipes,
  );

  router.post(
    '/',
    authMiddleware,
    createImageUploadMiddleware(RECIPE_IMAGE_FIELD),
    createRecipeRequest.middleware,
    recipeController.createRecipe,
  );

  router.get(
    '/popular',
    optionalAuthMiddleware,
    popularRecipesRequest.middleware,
    recipeController.getPopularRecipes,
  );

  router.get('/own', authMiddleware, paginationRequest.middleware, recipeController.getOwnRecipes);

  router.get(
    '/favorites',
    authMiddleware,
    paginationRequest.middleware,
    favoriteController.getFavorites,
  );

  router.get(
    '/users/:userId',
    authMiddleware,
    userRecipesRequest.middleware,
    recipeController.getUserRecipes,
  );

  router.get(
    '/:id',
    optionalAuthMiddleware,
    recipeIdRequest.middleware,
    recipeController.getRecipeById,
  );

  router.delete('/:id', authMiddleware, recipeIdRequest.middleware, recipeController.deleteRecipe);

  router.post(
    '/:id/favorites',
    authMiddleware,
    recipeIdRequest.middleware,
    favoriteController.addFavorite,
  );

  router.delete(
    '/:id/favorites',
    authMiddleware,
    recipeIdRequest.middleware,
    favoriteController.removeFavorite,
  );

  return router;
}
