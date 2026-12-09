import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { RECIPE_LIMITS } from '../../presentation/constants/recipe.constants';

extendZodWithOpenApi(z);

export const recipeSchema = z.object({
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
  isFavorite: z.boolean().openapi({
    description: 'True when the authenticated viewer saved this recipe; false for guests',
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const ingredientSchema = z.object({
  ingredientId: z.string(),
  name: z.string(),
  img: z.string().nullable(),
  measure: z.string(),
});

export const recipeListSchema = z.object({
  items: z.array(recipeSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  totalPages: z.number().int(),
});

export const popularListSchema = z.object({
  items: z.array(recipeSchema.extend({ favoritesCount: z.number().int() })),
});

export const recipeDetailSchema = recipeSchema.extend({ ingredients: z.array(ingredientSchema) });

export const favoriteStatusSchema = z.object({
  recipeId: z.string(),
  isFavorite: z.literal(true),
});

export const createRecipeMultipartSchema = z.object({
  thumb: z.string().openapi({
    type: 'string',
    format: 'binary',
    description: 'Recipe photo: JPEG, PNG or WebP, at most 5 MB, content must match the type',
  }),
  title: z.string().min(1).max(RECIPE_LIMITS.titleMax),
  description: z.string().min(1).max(RECIPE_LIMITS.descriptionMax),
  instructions: z.string().min(1).max(RECIPE_LIMITS.instructionsMax),
  categoryId: z.string().openapi({ example: '6462a6cd4c3d0ddd28897f8a' }),
  areaId: z.string().openapi({ example: '6462a6f04c3d0ddd28897f9b' }),
  time: z.number().int().min(RECIPE_LIMITS.timeMin).max(RECIPE_LIMITS.timeMax).openapi({
    description: 'Cooking time in minutes',
  }),
  ingredients: z.string().openapi({
    description: `JSON array of ${RECIPE_LIMITS.ingredientsMin}-${RECIPE_LIMITS.ingredientsMax} unique items { ingredientId, measure }`,
    example: '[{"ingredientId":"640c2dd963a319ea671e367e","measure":"200 g"}]',
  }),
});
