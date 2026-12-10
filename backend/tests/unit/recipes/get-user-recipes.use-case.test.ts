import { describe, expect, it } from 'vitest';
import { GetUserRecipesUseCase } from '../../../src/application/use-cases/recipe/get-user-recipes.use-case';
import { NotFoundError } from '../../../src/domain/errors/app-error';
import {
  buildRecipe,
  createRecipeRepositoryFake,
  OTHER_USER_ID,
  OWNER_ID,
} from '../support/recipe-fakes';
import { createUserRepositoryFake } from '../support/recipe-fakes';

describe('GetUserRecipesUseCase', () => {
  const users = createUserRepositoryFake();

  it('returns 404 for an unknown user', async () => {
    const recipes = createRecipeRepositoryFake();
    users.findById.mockResolvedValue(null);
    recipes.findByOwner.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 12,
      totalPages: 0,
    });

    await expect(
      new GetUserRecipesUseCase(recipes, users).execute({
        ownerId: OTHER_USER_ID,
        viewerId: OWNER_ID,
        page: 1,
        limit: 12,
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lists the owner recipes with the viewer context', async () => {
    const recipes = createRecipeRepositoryFake();
    const page = { items: [buildRecipe()], total: 1, page: 2, limit: 5, totalPages: 1 };
    users.findById.mockResolvedValue({
      id: OTHER_USER_ID,
      name: 'Other',
      email: 'other@example.test',
      passwordHash: null,
      avatar: null,
      token: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    recipes.findByOwner.mockResolvedValue(page);
    const query = { ownerId: OTHER_USER_ID, viewerId: OWNER_ID, page: 2, limit: 5 };

    await expect(new GetUserRecipesUseCase(recipes, users).execute(query)).resolves.toBe(page);
    expect(recipes.findByOwner).toHaveBeenCalledWith(query);
  });
});
