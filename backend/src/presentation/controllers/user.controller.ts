import { NextFunction, Request, Response } from 'express';
import { FollowUserUseCase } from '../../application/use-cases/follow/follow-user.use-case';
import { GetFollowersUseCase } from '../../application/use-cases/follow/get-followers.use-case';
import { GetFollowingUseCase } from '../../application/use-cases/follow/get-following.use-case';
import { UnfollowUserUseCase } from '../../application/use-cases/follow/unfollow-user.use-case';
import { requireAuthUser } from '../utils/require-auth-user';
import { followRequest, followersRequest, followingRequest } from '../validators/user.validator';

export class UserController {
  constructor(
    private readonly getFollowersUseCase: GetFollowersUseCase,
    private readonly getFollowingUseCase: GetFollowingUseCase,
    private readonly followUserUseCase: FollowUserUseCase,
    private readonly unfollowUserUseCase: UnfollowUserUseCase,
  ) {}

  getFollowers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params, query } = followersRequest.read(req);

      const result = await this.getFollowersUseCase.execute({
        userId: params.userId,
        viewerId: user.id,
        ...query,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getFollowing = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { query } = followingRequest.read(req);

      const result = await this.getFollowingUseCase.execute({
        userId: user.id,
        viewerId: user.id,
        ...query,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  follow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params } = followRequest.read(req);

      const result = await this.followUserUseCase.execute(user.id, params.userId);

      res.status(result.created ? 201 : 200).json(result.status);
    } catch (error) {
      next(error);
    }
  };

  unfollow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params } = followRequest.read(req);

      await this.unfollowUserUseCase.execute(user.id, params.userId);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
