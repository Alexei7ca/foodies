import { RequestHandler, Router } from 'express';

import { UserController } from '../controllers/user.controller';
import { UserProfileController } from '../controllers/user-profile.controller';
import { createImageUploadMiddleware } from '../middlewares/upload-image.middleware';
import {
  followersRequest,
  followingRequest,
  followRequest,
  userProfileRequest,
} from '../validators/user.validator';

export interface UserRouterDependencies {
  userController: UserController;
  profileController: UserProfileController;
  authMiddleware: RequestHandler;
}

export function createUserRouter({
  userController,
  profileController,
  authMiddleware,
}: UserRouterDependencies): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/current', profileController.current);
  router.patch('/avatars', createImageUploadMiddleware('avatar'), profileController.updateAvatar);

  router.get('/following', followingRequest.middleware, userController.getFollowing);
  router.get('/:userId/followers', followersRequest.middleware, userController.getFollowers);

  router.post('/:userId/follow', followRequest.middleware, userController.follow);
  router.delete('/:userId/follow', followRequest.middleware, userController.unfollow);

  router.get('/:id', userProfileRequest.middleware, profileController.profile);

  return router;
}
