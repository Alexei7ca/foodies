import { NextFunction, Request, Response } from 'express';
import { GetPopularRecipesUseCase } from '../../application/use-cases/recipe/get-popular-recipes.use-case';
import { GetRecipeByIdUseCase } from '../../application/use-cases/recipe/get-recipe-by-id.use-case';
import { GetRecipesUseCase } from '../../application/use-cases/recipe/get-recipes.use-case';
import {
  ListRecipesRequest,
  PopularRecipesRequest,
  RecipeIdRequest,
} from '../validators/recipe.validator';

export class RecipeController {
  constructor(
    private readonly getRecipesUseCase: GetRecipesUseCase,
    private readonly getRecipeByIdUseCase: GetRecipeByIdUseCase,
    private readonly getPopularRecipesUseCase: GetPopularRecipesUseCase,
  ) {}

  getRecipes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { query } = res.locals.validated as ListRecipesRequest;
      const result = await this.getRecipesUseCase.execute(query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getRecipeById = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { params } = res.locals.validated as RecipeIdRequest;
      const recipe = await this.getRecipeByIdUseCase.execute(params.id);
      res.status(200).json(recipe);
    } catch (error) {
      next(error);
    }
  };

  getPopularRecipes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { query } = res.locals.validated as PopularRecipesRequest;
      const items = await this.getPopularRecipesUseCase.execute(query.limit);
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };
}
