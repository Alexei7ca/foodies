import { Mocked, vi } from 'vitest';
import { Logger } from '../../../src/application/ports/logger.interface';
import { RecipeEntity } from '../../../src/domain/entities/recipe.entity';
import { CatalogRepository } from '../../../src/domain/repositories/catalog-repository.interface';
import { FavoriteRepository } from '../../../src/domain/repositories/favorite-repository.interface';
import { RecipeRepository } from '../../../src/domain/repositories/recipe-repository.interface';
import { UserRepository } from '../../../src/domain/repositories/user-repository.interface';

export const OWNER_ID = 'aaaaaaaaaaaaaaaaaaaaaaaa';
export const OTHER_USER_ID = 'bbbbbbbbbbbbbbbbbbbbbbbb';
export const RECIPE_ID = 'cccccccccccccccccccccccc';

export function buildRecipe(overrides: Partial<RecipeEntity> = {}): RecipeEntity {
  return {
    id: RECIPE_ID,
    title: 'Borscht',
    categoryId: 'dddddddddddddddddddddddd',
    areaId: 'eeeeeeeeeeeeeeeeeeeeeeee',
    instructions: 'Cook it',
    description: 'Beet soup',
    thumb: null,
    preview: null,
    time: 60,
    ownerId: OWNER_ID,
    isFavorite: false,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    ...overrides,
  };
}

export function createRecipeRepositoryFake(): Mocked<RecipeRepository> {
  return {
    findFiltered: vi.fn<RecipeRepository['findFiltered']>(),
    findById: vi.fn<RecipeRepository['findById']>(),
    findPopular: vi.fn<RecipeRepository['findPopular']>(),
    findByOwner: vi.fn<RecipeRepository['findByOwner']>(),
    findOwnership: vi.fn<RecipeRepository['findOwnership']>(),
    create: vi.fn<RecipeRepository['create']>(),
    deleteOwned: vi.fn<RecipeRepository['deleteOwned']>(),
  };
}

export function createCatalogRepositoryFake(): Mocked<CatalogRepository> {
  return {
    findAllCategories: vi.fn<CatalogRepository['findAllCategories']>(),
    findAllAreas: vi.fn<CatalogRepository['findAllAreas']>(),
    findAllIngredients: vi.fn<CatalogRepository['findAllIngredients']>(),
    findAllTestimonials: vi.fn<CatalogRepository['findAllTestimonials']>(),
    categoryExists: vi.fn<CatalogRepository['categoryExists']>().mockResolvedValue(true),
    areaExists: vi.fn<CatalogRepository['areaExists']>().mockResolvedValue(true),
    findMissingIngredientIds: vi
      .fn<CatalogRepository['findMissingIngredientIds']>()
      .mockResolvedValue([]),
  };
}

export function createFavoriteRepositoryFake(): Mocked<FavoriteRepository> {
  return {
    add: vi.fn<FavoriteRepository['add']>(),
    remove: vi.fn<FavoriteRepository['remove']>(),
    findRecipes: vi.fn<FavoriteRepository['findRecipes']>(),
  };
}

export function createUserRepositoryFake(): Mocked<UserRepository> {
  return {
    findById: vi.fn<UserRepository['findById']>(),
    findByEmail: vi.fn<UserRepository['findByEmail']>(),
    create: vi.fn<UserRepository['create']>(),
    updateToken: vi.fn<UserRepository['updateToken']>(),
    updateAvatar: vi.fn<UserRepository['updateAvatar']>(),
    getProfileStats: vi.fn<UserRepository['getProfileStats']>(),
    existsById: vi.fn<UserRepository['existsById']>(),
  };
}

export function createLoggerFake(): Mocked<Logger> {
  return {
    info: vi.fn<Logger['info']>(),
    warn: vi.fn<Logger['warn']>(),
    error: vi.fn<Logger['error']>(),
  };
}
