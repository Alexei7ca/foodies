import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';

import { USER_NOT_FOUND_MESSAGE } from '../../domain/errors/app-error';
import {
  followersRequest,
  followingRequest,
  followRequest,
  userProfileRequest,
} from '../../presentation/validators/user.validator';
import { errorResponse, jsonResponseContent } from './response-helpers';
import {
  followListSchema,
  followStatusSchema,
  currentUserProfileSchema,
  userProfileSchema,
  avatarUploadSchema,
  avatarResponseSchema,
} from './user-schemas';

const BEARER_AUTH: Record<string, string[]>[] = [{ bearerAuth: [] }];

const VALIDATION_ERROR = errorResponse('Validation error');
const UNAUTHORIZED = errorResponse('Missing, invalid or revoked token');
const USER_NOT_FOUND = errorResponse(USER_NOT_FOUND_MESSAGE);
const SELF_FOLLOW_ERROR = errorResponse('You cannot follow yourself');

export function registerUserPaths(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: 'get',
    path: '/users/current',
    tags: ['Users'],
    summary: 'Current user profile with recipe, favorite, follower and following counts',
    security: BEARER_AUTH,
    responses: {
      200: { description: 'OK', ...jsonResponseContent(currentUserProfileSchema) },
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/users/{id}',
    tags: ['Users'],
    summary: 'User profile with recipe and follower counts and viewer-aware isFollowing',
    security: BEARER_AUTH,
    request: { params: userProfileRequest.schema.shape.params },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(userProfileSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'patch',
    path: '/users/avatars',
    tags: ['Users'],
    summary: 'Replace the authenticated user avatar',
    description:
      'Upload one image in the avatar field. The authenticated user is always the owner.',
    security: BEARER_AUTH,
    request: {
      body: {
        required: true,
        content: {
          'multipart/form-data': { schema: avatarUploadSchema },
        },
      },
    },
    responses: {
      200: { description: 'Avatar updated', ...jsonResponseContent(avatarResponseSchema) },
      400: errorResponse('Missing image, invalid image type or content, or image larger than 5 MB'),
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
      502: errorResponse('Image storage rejected the upload'),
      503: errorResponse('Image storage is not configured'),
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/users/{userId}/followers',
    tags: ['Users'],
    summary: 'Followers of a user',
    description:
      'Paginated list of users following `userId`. `isFollowing` tells whether the authenticated user follows each listed follower.',
    security: BEARER_AUTH,
    request: {
      params: followersRequest.schema.shape.params,
      query: followersRequest.schema.shape.query,
    },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(followListSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'get',
    path: '/users/following',
    tags: ['Users'],
    summary: 'Users followed by the authenticated user',
    description:
      'Paginated list of profiles the authenticated user follows. Order: most recently followed first.',
    security: BEARER_AUTH,
    request: {
      query: followingRequest.schema.shape.query,
    },
    responses: {
      200: { description: 'OK', ...jsonResponseContent(followListSchema) },
      400: VALIDATION_ERROR,
      401: UNAUTHORIZED,
    },
  });

  registry.registerPath({
    method: 'post',
    path: '/users/{userId}/follow',
    tags: ['Users'],
    summary: 'Follow a user (idempotent)',
    description:
      'Returns 201 when the follow relationship was created, 200 when it already existed. Following yourself is rejected with 400.',
    security: BEARER_AUTH,
    request: {
      params: followRequest.schema.shape.params,
    },
    responses: {
      200: { description: 'Already following', ...jsonResponseContent(followStatusSchema) },
      201: { description: 'Followed', ...jsonResponseContent(followStatusSchema) },
      400: SELF_FOLLOW_ERROR,
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
    },
  });

  registry.registerPath({
    method: 'delete',
    path: '/users/{userId}/follow',
    tags: ['Users'],
    summary: 'Unfollow a user (idempotent)',
    description: 'Returns 204 whether the follow relationship existed or not.',
    security: BEARER_AUTH,
    request: {
      params: followRequest.schema.shape.params,
    },
    responses: {
      204: { description: 'Unfollowed or was not following' },
      400: SELF_FOLLOW_ERROR,
      401: UNAUTHORIZED,
      404: USER_NOT_FOUND,
    },
  });
}
