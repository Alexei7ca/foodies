import { NextFunction, Request, Response } from 'express';
import { AddFavoriteUseCase } from '../../application/use-cases/favorite/add-favorite.use-case';
import { GetFavoriteRecipesUseCase } from '../../application/use-cases/favorite/get-favorite-recipes.use-case';
import { RemoveFavoriteUseCase } from '../../application/use-cases/favorite/remove-favorite.use-case';
import { requireAuthUser } from '../utils/require-auth-user';
import { paginationRequest, recipeIdRequest } from '../validators/recipe.validator';

export class FavoriteController {
  constructor(
    private readonly addFavoriteUseCase: AddFavoriteUseCase,
    private readonly removeFavoriteUseCase: RemoveFavoriteUseCase,
    private readonly getFavoriteRecipesUseCase: GetFavoriteRecipesUseCase,
  ) {}

  addFavorite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params } = recipeIdRequest.read(req);
      const result = await this.addFavoriteUseCase.execute(user.id, params.id);
      res.status(result.created ? 201 : 200).json(result.status);
    } catch (error) {
      next(error);
    }
  };

  removeFavorite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params } = recipeIdRequest.read(req);
      await this.removeFavoriteUseCase.execute(user.id, params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  getFavorites = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { query } = paginationRequest.read(req);
      const result = await this.getFavoriteRecipesUseCase.execute({ ...query, userId: user.id });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
