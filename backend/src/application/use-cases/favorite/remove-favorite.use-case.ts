import { RecipeNotFoundError } from '../../../domain/errors/app-error';
import { FavoriteRepository } from '../../../domain/repositories/favorite-repository.interface';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';

export class RemoveFavoriteUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly favoriteRepository: FavoriteRepository,
  ) {}

  async execute(userId: string, recipeId: string): Promise<void> {
    const ownership = await this.recipeRepository.findOwnership(recipeId);

    if (!ownership) {
      throw new RecipeNotFoundError();
    }

    await this.favoriteRepository.remove(userId, recipeId);
  }
}
