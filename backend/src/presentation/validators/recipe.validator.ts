import { z } from 'zod';

const hexId = z.string().regex(/^[a-f0-9]{24}$/, 'Must be a 24-character hex id');

export const listRecipesRequestSchema = z.object({
  query: z.object({
    category: hexId.optional(),
    area: hexId.optional(),
    ingredient: hexId.optional(),
    page: z.coerce.number().int().min(1).max(999).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
  }),
});

export const popularRecipesRequestSchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().min(1).max(100).default(4),
  }),
});

export const recipeIdRequestSchema = z.object({
  params: z.object({
    id: hexId,
  }),
});

export type ListRecipesRequest = z.infer<typeof listRecipesRequestSchema>;
export type PopularRecipesRequest = z.infer<typeof popularRecipesRequestSchema>;
export type RecipeIdRequest = z.infer<typeof recipeIdRequestSchema>;
