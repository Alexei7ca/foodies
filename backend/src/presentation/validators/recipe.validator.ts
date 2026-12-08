import { z } from 'zod';
import { RECIPE_LIMITS, RECIPE_PAGINATION } from '../constants/recipe.constants';
import { createRequestValidator } from '../middlewares/validate-request.middleware';

const hexId = z.string().regex(/^[a-f0-9]{24}$/, 'Must be a 24-character hex id');

const limitQuery = (defaultLimit: number): z.ZodDefault<z.ZodNumber> =>
  z.coerce
    .number()
    .int()
    .min(RECIPE_PAGINATION.limitMin)
    .max(RECIPE_PAGINATION.limitMax)
    .default(defaultLimit);

const paginationQuery = {
  page: z.coerce
    .number()
    .int()
    .min(RECIPE_PAGINATION.pageMin)
    .max(RECIPE_PAGINATION.pageMax)
    .default(RECIPE_PAGINATION.defaultPage),
  limit: limitQuery(RECIPE_PAGINATION.defaultLimit),
};

const requiredText = (max: number): z.ZodString => z.string().trim().min(1).max(max);

const recipeIngredientSchema = z.object({
  ingredientId: hexId,
  measure: requiredText(RECIPE_LIMITS.measureMax),
});

const ingredientListSchema = z
  .array(recipeIngredientSchema)
  .min(RECIPE_LIMITS.ingredientsMin)
  .max(RECIPE_LIMITS.ingredientsMax)
  .refine(
    (items) => new Set(items.map((item) => item.ingredientId)).size === items.length,
    'Ingredients must be unique',
  );

const ingredientsJsonSchema = z
  .string()
  .transform((value, ctx): unknown => {
    try {
      return JSON.parse(value);
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Ingredients must be a JSON array' });
      return z.NEVER;
    }
  })
  .pipe(ingredientListSchema);

export const listRecipesRequest = createRequestValidator(
  z.object({
    query: z.object({
      category: hexId.optional(),
      area: hexId.optional(),
      ingredient: hexId.optional(),
      ...paginationQuery,
    }),
  }),
);

export const paginationRequest = createRequestValidator(
  z.object({ query: z.object(paginationQuery) }),
);

export const popularRecipesRequest = createRequestValidator(
  z.object({
    query: z.object({
      limit: limitQuery(RECIPE_PAGINATION.defaultPopularLimit),
    }),
  }),
);

export const recipeIdRequest = createRequestValidator(
  z.object({ params: z.object({ id: hexId }) }),
);

export const userRecipesRequest = createRequestValidator(
  z.object({
    params: z.object({ userId: hexId }),
    query: z.object(paginationQuery),
  }),
);

export const createRecipeBodySchema = z.object({
  title: requiredText(RECIPE_LIMITS.titleMax),
  description: requiredText(RECIPE_LIMITS.descriptionMax),
  instructions: requiredText(RECIPE_LIMITS.instructionsMax),
  categoryId: hexId,
  areaId: hexId,
  time: z.coerce.number().int().min(RECIPE_LIMITS.timeMin).max(RECIPE_LIMITS.timeMax),
  ingredients: ingredientsJsonSchema,
});

export const createRecipeRequest = createRequestValidator(
  z.object({ body: createRecipeBodySchema }),
);
