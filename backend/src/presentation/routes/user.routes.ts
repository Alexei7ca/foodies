import { RequestHandler, Router } from 'express';
import { followersRequest, followingRequest, followRequest } from '../validators/user.validator';
import { UserController } from '../controllers/user.controller';

export interface UserRouterDependencies {
  userController: UserController;
  authMiddleware: RequestHandler;
}

export function createUserRouter({
  userController,
  authMiddleware,
}: UserRouterDependencies): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/following', followingRequest.middleware, userController.getFollowing);
  router.get('/:userId/followers', followersRequest.middleware, userController.getFollowers);
  router.post('/:userId/follow', followRequest.middleware, userController.follow);
  router.delete('/:userId/follow', followRequest.middleware, userController.unfollow);

  return router;
}
