import { RECIPE_PAGINATION } from '../constants/recipe.constants';
import { z } from 'zod';

export const hexId = z.string().regex(/^[a-f0-9]{24}$/, 'Must be a 24-character hex id');

export const limitQuery = (defaultLimit: number): z.ZodDefault<z.ZodNumber> =>
  z.coerce
    .number()
    .int()
    .min(RECIPE_PAGINATION.limitMin)
    .max(RECIPE_PAGINATION.limitMax)
    .default(defaultLimit);

export const paginationQuery = {
  page: z.coerce
    .number()
    .int()
    .min(RECIPE_PAGINATION.pageMin)
    .max(RECIPE_PAGINATION.pageMax)
    .default(RECIPE_PAGINATION.defaultPage),
  limit: limitQuery(RECIPE_PAGINATION.defaultLimit),
};
