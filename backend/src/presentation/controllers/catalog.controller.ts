import { NextFunction, Request, Response } from 'express';
import { GetAreasUseCase } from '../../application/use-cases/catalog/get-areas.use-case';
import { GetCategoriesUseCase } from '../../application/use-cases/catalog/get-categories.use-case';
import { GetIngredientsUseCase } from '../../application/use-cases/catalog/get-ingredients.use-case';
import { GetTestimonialsUseCase } from '../../application/use-cases/catalog/get-testimonials.use-case';

export class CatalogController {
  constructor(
    private readonly getCategoriesUseCase: GetCategoriesUseCase,
    private readonly getAreasUseCase: GetAreasUseCase,
    private readonly getIngredientsUseCase: GetIngredientsUseCase,
    private readonly getTestimonialsUseCase: GetTestimonialsUseCase,
  ) {}

  getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await this.getCategoriesUseCase.execute();
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };

  getAreas = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await this.getAreasUseCase.execute();
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };

  getIngredients = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await this.getIngredientsUseCase.execute();
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };

  getTestimonials = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await this.getTestimonialsUseCase.execute();
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  };
}
