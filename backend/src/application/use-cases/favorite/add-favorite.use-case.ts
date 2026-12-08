import { RecipeNotFoundError } from '../../../domain/errors/app-error';
import { FavoriteRepository } from '../../../domain/repositories/favorite-repository.interface';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';
import { AddFavoriteResultDto } from '../../dtos/recipe.dto';

export class AddFavoriteUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly favoriteRepository: FavoriteRepository,
  ) {}

  async execute(userId: string, recipeId: string): Promise<AddFavoriteResultDto> {
    const ownership = await this.recipeRepository.findOwnership(recipeId);

    if (!ownership) {
      throw new RecipeNotFoundError();
    }

    const created = await this.favoriteRepository.add(userId, recipeId);

    return { created, status: { recipeId, isFavorite: true } };
  }
}
