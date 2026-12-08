import { beforeEach, describe, expect, it, Mocked } from 'vitest';
import { CreateRecipeInputDto } from '../../../src/application/dtos/recipe.dto';
import { Logger } from '../../../src/application/ports/logger.interface';
import { CreateRecipeUseCase } from '../../../src/application/use-cases/recipe/create-recipe.use-case';
import { CatalogRepository } from '../../../src/domain/repositories/catalog-repository.interface';
import { RecipeRepository } from '../../../src/domain/repositories/recipe-repository.interface';
import { BadRequestError } from '../../../src/domain/errors/app-error';
import { FakeStorageService } from '../../support/fake-storage.service';
import { PNG_IMAGE } from '../../support/image-fixtures';
import {
  buildRecipe,
  createCatalogRepositoryFake,
  createLoggerFake,
  createRecipeRepositoryFake,
  OWNER_ID,
  RECIPE_ID,
} from '../support/recipe-fakes';

const INPUT: CreateRecipeInputDto = {
  ownerId: OWNER_ID,
  title: 'Borscht',
  description: 'Beet soup',
  instructions: 'Cook it',
  categoryId: 'dddddddddddddddddddddddd',
  areaId: 'eeeeeeeeeeeeeeeeeeeeeeee',
  time: 60,
  ingredients: [{ ingredientId: 'ffffffffffffffffffffffff', measure: '2 beets' }],
  image: PNG_IMAGE,
};

describe('CreateRecipeUseCase', () => {
  let recipes: Mocked<RecipeRepository>;
  let catalog: Mocked<CatalogRepository>;
  let storage: FakeStorageService;
  let logger: Mocked<Logger>;
  let useCase: CreateRecipeUseCase;

  beforeEach(() => {
    recipes = createRecipeRepositoryFake();
    catalog = createCatalogRepositoryFake();
    storage = new FakeStorageService();
    logger = createLoggerFake();
    useCase = new CreateRecipeUseCase(
      recipes,
      catalog,
      storage,
      { generate: () => RECIPE_ID },
      logger,
    );
  });

  it('uploads under the recipe id and persists the recipe for the caller', async () => {
    const created = buildRecipe();
    recipes.create.mockResolvedValue(created);

    const result = await useCase.execute(INPUT);

    expect(result).toBe(created);
    expect(storage.uploads).toEqual([
      { buffer: PNG_IMAGE, folder: 'foodies/recipes', fileName: RECIPE_ID },
    ]);
    expect(recipes.create).toHaveBeenCalledWith({
      id: RECIPE_ID,
      title: INPUT.title,
      categoryId: INPUT.categoryId,
      areaId: INPUT.areaId,
      instructions: INPUT.instructions,
      description: INPUT.description,
      thumb: `https://res.cloudinary.com/fake-cloud/image/upload/v1/foodies/recipes/${RECIPE_ID}.png`,
      time: INPUT.time,
      ownerId: OWNER_ID,
      ingredients: INPUT.ingredients,
    });
  });

  it('rejects unknown references before uploading anything', async () => {
    catalog.categoryExists.mockResolvedValue(false);
    catalog.areaExists.mockResolvedValue(false);
    catalog.findMissingIngredientIds.mockResolvedValue(['ffffffffffffffffffffffff']);

    const error = await useCase.execute(INPUT).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(BadRequestError);
    expect(error).toMatchObject({
      details: [
        { path: 'body.categoryId', message: 'Category not found' },
        { path: 'body.areaId', message: 'Area not found' },
        { path: 'body.ingredients', message: 'Ingredient ffffffffffffffffffffffff not found' },
      ],
    });
    expect(storage.uploads).toHaveLength(0);
    expect(recipes.create).not.toHaveBeenCalled();
  });

  it('does not persist when the upload fails', async () => {
    storage.failUploads = true;

    await expect(useCase.execute(INPUT)).rejects.toThrow('Fake upload failure');
    expect(recipes.create).not.toHaveBeenCalled();
  });

  it('deletes the uploaded image and rethrows when persisting fails', async () => {
    const dbError = new Error('insert failed');
    recipes.create.mockRejectedValue(dbError);

    await expect(useCase.execute(INPUT)).rejects.toBe(dbError);
    expect(storage.deletedPublicIds).toEqual([`foodies/recipes/${RECIPE_ID}`]);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs a failed cleanup and still surfaces the persistence error', async () => {
    const dbError = new Error('insert failed');
    recipes.create.mockRejectedValue(dbError);
    storage.failDeletes = true;

    await expect(useCase.execute(INPUT)).rejects.toBe(dbError);
    expect(logger.error).toHaveBeenCalledWith(
      `Failed to delete orphaned recipe image foodies/recipes/${RECIPE_ID}`,
      expect.any(Error),
    );
  });
});
