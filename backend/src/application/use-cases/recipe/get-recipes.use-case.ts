import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import {
  RecipeFilterQuery,
  RecipeRepository,
} from '../../../domain/repositories/recipe-repository.interface';
import { PaginatedResult } from '../../../domain/types/pagination';

export class GetRecipesUseCase {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  async execute(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>> {
    return this.recipeRepository.findFiltered(query);
  }
}
