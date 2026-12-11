import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

const profileIdentitySchema = z.object({
  id: z.string(),
  avatar: z.string().nullable(),
  name: z.string(),
  email: z.string().email(),
});

export const currentUserProfileSchema = profileIdentitySchema.extend({
  recipesCount: z.number().int().nonnegative(),
  favoritesCount: z.number().int().nonnegative(),
  followersCount: z.number().int().nonnegative(),
  followingCount: z.number().int().nonnegative(),
});

export const userProfileSchema = profileIdentitySchema.extend({
  recipesCount: z.number().int().nonnegative(),
  followersCount: z.number().int().nonnegative(),
  isFollowing: z
    .boolean()
    .openapi({ description: 'Whether the authenticated viewer follows this user' }),
});

export const avatarUploadSchema = z.object({
  avatar: z
    .string()
    .openapi({ format: 'binary', description: 'One JPEG, PNG or WebP image, at most 5 MB' }),
});

export const avatarResponseSchema = z.object({ avatar: z.string().url() });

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
