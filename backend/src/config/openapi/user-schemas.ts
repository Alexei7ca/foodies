import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const followRecipePreviewSchema = z.object({
  id: z.string(),
  title: z.string(),
  thumb: z.string().nullable(),
  preview: z.string().nullable(),
  time: z.number().int().nullable(),
  createdAt: z.string().openapi({ format: 'date-time' }),
});

export const followListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatar: z.string().nullable(),
  recipesCount: z.number().int().openapi({
    description: 'Total number of recipes created by this user',
  }),
  latestRecipes: z.array(followRecipePreviewSchema).openapi({
    description: 'Up to 3 most recent recipes of this user, newest first',
  }),
  isFollowing: z.boolean().openapi({
    description:
      'True when the authenticated viewer follows this user. Always true for GET /users/following.',
  }),
});

export const followListSchema = z.object({
  items: z.array(followListItemSchema),
  total: z.number().int(),
  page: z.number().int(),
  limit: z.number().int(),
  totalPages: z.number().int(),
});

export const followStatusSchema = z.object({
  userId: z.string().openapi({ description: 'The user that is now followed' }),
  isFollowing: z.literal(true),
});
