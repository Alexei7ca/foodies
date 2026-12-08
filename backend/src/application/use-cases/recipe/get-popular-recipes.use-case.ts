import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';

export class GetPopularRecipesUseCase {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  async execute(limit: number, viewerId?: string): Promise<RecipeEntity[]> {
    return this.recipeRepository.findPopular(limit, viewerId);
  }
}
