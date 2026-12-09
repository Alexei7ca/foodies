import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import {
  FavoriteRecipesQuery,
  FavoriteRepository,
} from '../../../domain/repositories/favorite-repository.interface';
import { PaginatedResult } from '../../../domain/types/pagination';

export class GetFavoriteRecipesUseCase {
  constructor(private readonly favoriteRepository: FavoriteRepository) {}

  async execute(query: FavoriteRecipesQuery): Promise<PaginatedResult<RecipeEntity>> {
    return this.favoriteRepository.findRecipes(query);
  }
}
