import { beforeEach, describe, expect, it, Mocked } from 'vitest';
import { AddFavoriteUseCase } from '../../../src/application/use-cases/favorite/add-favorite.use-case';
import { RemoveFavoriteUseCase } from '../../../src/application/use-cases/favorite/remove-favorite.use-case';
import { NotFoundError } from '../../../src/domain/errors/app-error';
import { FavoriteRepository } from '../../../src/domain/repositories/favorite-repository.interface';
import { RecipeRepository } from '../../../src/domain/repositories/recipe-repository.interface';
import {
  createFavoriteRepositoryFake,
  createRecipeRepositoryFake,
  OTHER_USER_ID,
  OWNER_ID,
  RECIPE_ID,
} from '../support/recipe-fakes';

describe('favorite use cases', () => {
  let recipes: Mocked<RecipeRepository>;
  let favorites: Mocked<FavoriteRepository>;

  beforeEach(() => {
    recipes = createRecipeRepositoryFake();
    favorites = createFavoriteRepositoryFake();
    recipes.findOwnership.mockResolvedValue({ ownerId: OTHER_USER_ID, thumb: null });
  });

  it('reports whether the favorite was newly created', async () => {
    const useCase = new AddFavoriteUseCase(recipes, favorites);
    favorites.add.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    const first = await useCase.execute(OWNER_ID, RECIPE_ID);
    const second = await useCase.execute(OWNER_ID, RECIPE_ID);

    expect(first).toEqual({ created: true, status: { recipeId: RECIPE_ID, isFavorite: true } });
    expect(second).toEqual({ created: false, status: { recipeId: RECIPE_ID, isFavorite: true } });
    expect(favorites.add).toHaveBeenCalledWith(OWNER_ID, RECIPE_ID);
  });

  it('rejects favoriting a missing recipe', async () => {
    recipes.findOwnership.mockResolvedValue(null);

    await expect(
      new AddFavoriteUseCase(recipes, favorites).execute(OWNER_ID, RECIPE_ID),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(favorites.add).not.toHaveBeenCalled();
  });

  it('removes favorites idempotently for existing recipes only', async () => {
    const useCase = new RemoveFavoriteUseCase(recipes, favorites);

    await useCase.execute(OWNER_ID, RECIPE_ID);
    expect(favorites.remove).toHaveBeenCalledWith(OWNER_ID, RECIPE_ID);

    recipes.findOwnership.mockResolvedValue(null);
    await expect(useCase.execute(OWNER_ID, RECIPE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});
