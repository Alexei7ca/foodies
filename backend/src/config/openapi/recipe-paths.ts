import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { RECIPE_NOT_FOUND_MESSAGE } from '../../domain/errors/app-error';
import {
  listRecipesRequest,
  paginationRequest,
  popularRecipesRequest,
  recipeIdRequest,
  userRecipesRequest,
} from '../../presentation/validators/recipe.validator';
import {
  createRecipeMultipartSchema,
  favoriteStatusSchema,
  popularListSchema,
  recipeDetailSchema,
  recipeListSchema,
} from './recipe-schemas';
import { errorResponse, jsonResponseContent } from './response-helpers';

const BEARER_AUTH: Record<string, string[]>[] = [{ bearerAuth: [] }];
const OPTIONAL_BEARER_AUTH: Record<string, string[]>[] = [{}, { bearerAuth: [] }];

const VALIDATION_ERROR = errorResponse('Validation error');
const UNAUTHORIZED = errorResponse('Missing, invalid or revoked token');
const RECIPE_NOT_FOUND = errorResponse(RECIPE_NOT_FOUND_MESSAGE);

export function registerRecipePaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'get',
    path: '/recipes',
    tags: ['Recipes'],
    summary: 'Search recipes by category, area and ingredient with pagination',
    description: 'A valid Bearer token is optional and only affects `isFavorite`.',
    security: OPTIONAL_BEARER_AUTH,
    request: { query: listRecipesRequest.schema.shape.query },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(recipeListSchema) },
      400: VALIDATION_ERROR,
    },
  });

  registry.registerPath({
    method: 'post',
    path: '/recipes',
    tags: ['Recipes'],
    summary: 'Create a recipe owned by the authenticated user',
    security: BEARER_AUTH,
    request: {
      body: {
        required: true,
        content: { 'multipart/form-data': { schema: createRecipeMultipartSchema } },
      },
    },
    responses: {
      201: { description: 'Created', ...jsonResponseContent(recipeDetailSchema) },
      400: errorResponse('Validation error, unknown reference or invalid image'),
      401: UNAUTHORIZED,
      502: errorResponse('Image storage rejected the upload'),
      503: errorResponse('Image storage is not configured'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/recipes/popular',
    tags: ['Recipes'],
    summary: 'Most favorited recipes',
    security: OPTIONAL_BEARER_AUTH,
    request: { query: popularRecipesRequest.schema.shape.query },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(popularListSchema) },
      400: VALIDATION_ERROR,
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/recipes/own',
    tags: ['Recipes'],
    summary: 'Recipes created by the authenticated user',
    security: BEARER_AUTH,
    request: { query: paginationRequest.schema.shape.query },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(recipeListSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/recipes/favorites',
    tags: ['Favorites'],
    summary: 'Favorite recipes of the authenticated user, newest first',
    security: BEARER_AUTH,
    request: { query: paginationRequest.schema.shape.query },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(recipeListSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/recipes/users/{userId}',
    tags: ['Recipes'],
    summary: 'Recipes created by another user (UserPage)',
    security: BEARER_AUTH,
    request: {
      params: userRecipesRequest.schema.shape.params,
      query: userRecipesRequest.schema.shape.query,
    },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(recipeListSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      404: errorResponse('User not found'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/recipes/{id}',
    tags: ['Recipes'],
    summary: 'Recipe details with ingredients',
    security: OPTIONAL_BEARER_AUTH,
    request: { params: recipeIdRequest.schema.shape.params },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(recipeDetailSchema) },
      400: VALIDATION_ERROR,
      404: RECIPE_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'delete',
    path: '/recipes/{id}',
    tags: ['Recipes'],
    summary: 'Delete an own recipe',
    security: BEARER_AUTH,
    request: { params: recipeIdRequest.schema.shape.params },
    responses: {
      204: { description: 'Deleted' },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      403: errorResponse('Recipe belongs to another user'),
      404: RECIPE_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'post',
    path: '/recipes/{id}/favorites',
    tags: ['Favorites'],
    summary: 'Add a recipe to favorites (idempotent)',
    security: BEARER_AUTH,
    request: { params: recipeIdRequest.schema.shape.params },
    responses: {
      200: { description: 'Already in favorites', ...jsonResponseContent(favoriteStatusSchema) },
      201: { description: 'Added to favorites', ...jsonResponseContent(favoriteStatusSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      404: RECIPE_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'delete',
    path: '/recipes/{id}/favorites',
    tags: ['Favorites'],
    summary: 'Remove a recipe from favorites (idempotent)',
    security: BEARER_AUTH,
    request: { params: recipeIdRequest.schema.shape.params },
    responses: {
      204: { description: 'Removed or was not a favorite' },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      404: RECIPE_NOT_FOUND,
    },
  });
}
