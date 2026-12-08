import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import {
  PaginatedResult,
  RecipeFilterQuery,
  RecipeRepository,
} from '../../../domain/repositories/recipe-repository.interface';

export class GetRecipesUseCase {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  async execute(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>> {
    return this.recipeRepository.findFiltered(query);
  }
}
