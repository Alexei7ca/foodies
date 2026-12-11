import { z } from 'zod';
import { createRequestValidator } from '../middlewares/validate-request.middleware';
import { hexId, paginationQuery } from './common.validator';

export const userProfileRequest = createRequestValidator(
  z.object({ params: z.object({ id: hexId }) }),
);

export const followersRequest = createRequestValidator(
  z.object({
    params: z.object({ userId: hexId }),
    query: z.object(paginationQuery),
  }),
);

export const followingRequest = createRequestValidator(
  z.object({ query: z.object(paginationQuery) }),
);

export const followRequest = createRequestValidator(
  z.object({ params: z.object({ userId: hexId }) }),
);
