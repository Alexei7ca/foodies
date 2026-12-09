import { NextFunction, Request, Response } from 'express';
import { CreateRecipeUseCase } from '../../application/use-cases/recipe/create-recipe.use-case';
import { DeleteRecipeUseCase } from '../../application/use-cases/recipe/delete-recipe.use-case';
import { GetPopularRecipesUseCase } from '../../application/use-cases/recipe/get-popular-recipes.use-case';
import { GetRecipeByIdUseCase } from '../../application/use-cases/recipe/get-recipe-by-id.use-case';
import { GetRecipesUseCase } from '../../application/use-cases/recipe/get-recipes.use-case';
import { GetUserRecipesUseCase } from '../../application/use-cases/recipe/get-user-recipes.use-case';
import { BadRequestError } from '../../domain/errors/app-error';
import { requireAuthUser } from '../utils/require-auth-user';
import {
  createRecipeRequest,
  listRecipesRequest,
  paginationRequest,
  popularRecipesRequest,
  recipeIdRequest,
  userRecipesRequest,
} from '../validators/recipe.validator';

export interface RecipeUseCases {
  getRecipes: GetRecipesUseCase;
  getRecipeById: GetRecipeByIdUseCase;
  getPopularRecipes: GetPopularRecipesUseCase;
  createRecipe: CreateRecipeUseCase;
  deleteRecipe: DeleteRecipeUseCase;
  getUserRecipes: GetUserRecipesUseCase;
}

export class RecipeController {
  constructor(private readonly useCases: RecipeUseCases) {}

  getRecipes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { query } = listRecipesRequest.read(req);
      const result = await this.useCases.getRecipes.execute({ ...query, viewerId: req.user?.id });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getRecipeById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { params } = recipeIdRequest.read(req);
      const recipe = await this.useCases.getRecipeById.execute(params.id, req.user?.id);
      res.status(200).json(recipe);
    } catch (error) {
      next(error);
    }
  };

  getPopularRecipes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { query } = popularRecipesRequest.read(req);
      const items = await this.useCases.getPopularRecipes.execute(query.limit, req.user?.id);
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };

  createRecipe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { body } = createRecipeRequest.read(req);

      if (!req.file) {
        throw new BadRequestError('Image file is required');
      }

      const recipe = await this.useCases.createRecipe.execute({
        ...body,
        ownerId: user.id,
        image: req.file.buffer,
      });
      res.status(201).json(recipe);
    } catch (error) {
      next(error);
    }
  };

  deleteRecipe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params } = recipeIdRequest.read(req);
      await this.useCases.deleteRecipe.execute(params.id, user.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  getOwnRecipes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { query } = paginationRequest.read(req);
      const result = await this.useCases.getUserRecipes.execute({
        ...query,
        ownerId: user.id,
        viewerId: user.id,
      });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getUserRecipes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = requireAuthUser(req);
      const { params, query } = userRecipesRequest.read(req);
      const result = await this.useCases.getUserRecipes.execute({
        ...query,
        ownerId: params.userId,
        viewerId: user.id,
      });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
