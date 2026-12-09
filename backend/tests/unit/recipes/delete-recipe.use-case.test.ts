import { beforeEach, describe, expect, it, Mocked } from 'vitest';
import { Logger } from '../../../src/application/ports/logger.interface';
import { DeleteRecipeUseCase } from '../../../src/application/use-cases/recipe/delete-recipe.use-case';
import { ForbiddenError, NotFoundError } from '../../../src/domain/errors/app-error';
import { RecipeRepository } from '../../../src/domain/repositories/recipe-repository.interface';
import { FakeStorageService } from '../../support/fake-storage.service';
import {
  createLoggerFake,
  createRecipeRepositoryFake,
  OTHER_USER_ID,
  OWNER_ID,
  RECIPE_ID,
} from '../support/recipe-fakes';

const OWN_THUMB = `https://res.cloudinary.com/fake-cloud/image/upload/v1/foodies/recipes/${RECIPE_ID}.png`;

describe('DeleteRecipeUseCase', () => {
  let recipes: Mocked<RecipeRepository>;
  let storage: FakeStorageService;
  let logger: Mocked<Logger>;
  let useCase: DeleteRecipeUseCase;

  beforeEach(() => {
    recipes = createRecipeRepositoryFake();
    storage = new FakeStorageService();
    logger = createLoggerFake();
    useCase = new DeleteRecipeUseCase(recipes, storage, logger);
  });

  it('returns 404 for a missing recipe before checking ownership', async () => {
    recipes.findOwnership.mockResolvedValue(null);

    await expect(useCase.execute(RECIPE_ID, OWNER_ID)).rejects.toBeInstanceOf(NotFoundError);
    expect(recipes.deleteOwned).not.toHaveBeenCalled();
  });

  it('forbids deleting a recipe owned by someone else', async () => {
    recipes.findOwnership.mockResolvedValue({ ownerId: OTHER_USER_ID, thumb: OWN_THUMB });

    await expect(useCase.execute(RECIPE_ID, OWNER_ID)).rejects.toBeInstanceOf(ForbiddenError);
    expect(recipes.deleteOwned).not.toHaveBeenCalled();
    expect(storage.deletedPublicIds).toHaveLength(0);
  });

  it('deletes the row and then the uploaded image', async () => {
    recipes.findOwnership.mockResolvedValue({ ownerId: OWNER_ID, thumb: OWN_THUMB });
    recipes.deleteOwned.mockResolvedValue(true);

    await useCase.execute(RECIPE_ID, OWNER_ID);

    expect(recipes.deleteOwned).toHaveBeenCalledWith(RECIPE_ID, OWNER_ID);
    expect(storage.deletedPublicIds).toEqual([`foodies/recipes/${RECIPE_ID}`]);
  });

  it.each([
    ['a legacy seed image', 'https://ftp.goit.study/img/so-yummy/preview/Borscht.jpg'],
    [
      'another recipe image',
      'https://res.cloudinary.com/fake-cloud/image/upload/v1/foodies/recipes/dddddddddddddddddddddddd.png',
    ],
    ['no image', null],
  ])('leaves %s untouched', async (_label, thumb) => {
    recipes.findOwnership.mockResolvedValue({ ownerId: OWNER_ID, thumb });
    recipes.deleteOwned.mockResolvedValue(true);

    await useCase.execute(RECIPE_ID, OWNER_ID);

    expect(recipes.deleteOwned).toHaveBeenCalledWith(RECIPE_ID, OWNER_ID);
    expect(storage.deletedPublicIds).toHaveLength(0);
  });

  it('reports 404 when the recipe disappears between the ownership check and delete', async () => {
    recipes.findOwnership.mockResolvedValue({ ownerId: OWNER_ID, thumb: OWN_THUMB });
    recipes.deleteOwned.mockResolvedValue(false);

    await expect(useCase.execute(RECIPE_ID, OWNER_ID)).rejects.toBeInstanceOf(NotFoundError);
    expect(storage.deletedPublicIds).toHaveLength(0);
  });

  it('logs instead of failing when the image cannot be deleted', async () => {
    recipes.findOwnership.mockResolvedValue({ ownerId: OWNER_ID, thumb: OWN_THUMB });
    recipes.deleteOwned.mockResolvedValue(true);
    storage.failDeletes = true;

    await expect(useCase.execute(RECIPE_ID, OWNER_ID)).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      `Failed to delete recipe image foodies/recipes/${RECIPE_ID}`,
      expect.any(Error),
    );
  });
});
