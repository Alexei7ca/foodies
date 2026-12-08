import {
  extendZodWithOpenApi,
  OpenApiGeneratorV3,
  OpenAPIRegistry,
  ResponseConfig,
} from '@asteasolutions/zod-to-openapi';
import { z, ZodType } from 'zod';
import {
  listRecipesRequestSchema,
  popularRecipesRequestSchema,
  recipeIdRequestSchema,
} from '../presentation/validators/recipe.validator';

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const json = (schema: ZodType): Pick<ResponseConfig, 'content'> => ({
  content: { 'application/json': { schema } },
});

const errorResponse = {
  content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
};

const recipeSchema = z.object({
  id: z.string(),
  title: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  areaId: z.string(),
  areaName: z.string(),
  instructions: z.string(),
  description: z.string(),
  thumb: z.string().nullable(),
  preview: z.string().nullable(),
  time: z.number().int().nullable(),
  ownerId: z.string(),
  owner: z.object({ id: z.string(), name: z.string(), avatar: z.string().nullable() }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const ingredientSchema = z.object({
  ingredientId: z.string(),
  name: z.string(),
  img: z.string().nullable(),
  measure: z.string(),
});

const recipeListSchema = z.object({
  items: z.array(recipeSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  totalPages: z.number().int(),
});

const popularRecipeSchema = recipeSchema.extend({ favoritesCount: z.number().int() });
const popularListSchema = z.object({ items: z.array(popularRecipeSchema) });

const recipeDetailSchema = recipeSchema.extend({ ingredients: z.array(ingredientSchema) });

registry.registerPath({
  method: 'get',
  path: '/recipes',
  tags: ['Recipes'],
  request: { query: listRecipesRequestSchema.shape.query },
  responses: {
    200: { description: 'OK', ...json(recipeListSchema) },
    400: { description: 'Validation error', ...errorResponse },
  },
});

registry.registerPath({
  method: 'get',
  path: '/recipes/popular',
  tags: ['Recipes'],
  request: { query: popularRecipesRequestSchema.shape.query },
  responses: {
    200: { description: 'OK', ...json(popularListSchema) },
    400: { description: 'Validation error', ...errorResponse },
  },
});

registry.registerPath({
  method: 'get',
  path: '/recipes/{id}',
  tags: ['Recipes'],
  request: { params: recipeIdRequestSchema.shape.params },
  responses: {
    200: { description: 'OK', ...json(recipeDetailSchema) },
    400: { description: 'Validation error', ...errorResponse },
    404: { description: 'Recipe not found', ...errorResponse },
  },
});

export const openApiPaths = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.3',
  info: { title: '', version: '' },
}).paths;
