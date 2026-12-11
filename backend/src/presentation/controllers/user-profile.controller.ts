import { NextFunction, Request, Response } from 'express';

import { GetCurrentUserUseCase } from '../../application/use-cases/user/get-current-user.use-case';
import { GetUserProfileUseCase } from '../../application/use-cases/user/get-user-profile.use-case';
import { UpdateAvatarUseCase } from '../../application/use-cases/user/update-avatar.use-case';
import { BadRequestError } from '../../domain/errors/app-error';
import { requireAuthUser } from '../utils/require-auth-user';
import { userProfileRequest } from '../validators/user.validator';

export class UserProfileController {
  constructor(
    private readonly getCurrentUser: GetCurrentUserUseCase,
    private readonly getUserProfile: GetUserProfileUseCase,
    private readonly updateAvatarUseCase: UpdateAvatarUseCase,
  ) {}

  current = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const profile = await this.getCurrentUser.execute(user.id);

      res.json(profile);
    } catch (error) {
      next(error);
    }
  };

  profile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const viewer = requireAuthUser(req);
      const { params } = userProfileRequest.read(req);
      const profile = await this.getUserProfile.execute(viewer.id, params.id);

      res.json(profile);
    } catch (error) {
      next(error);
    }
  };

  updateAvatar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);

      if (!req.file) {
        throw new BadRequestError('Image file is required');
      }

      const result = await this.updateAvatarUseCase.execute(user.id, req.file.buffer);

      res.json(result);
    } catch (error) {
      next(error);
    }
  };
}
