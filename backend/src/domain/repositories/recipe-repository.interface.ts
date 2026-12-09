import { RecipeEntity } from '../entities/recipe.entity';
import { PaginatedResult, PaginationQuery } from '../types/pagination';

export interface RecipeFilterQuery extends PaginationQuery {
  category?: string;
  area?: string;
  ingredient?: string;
  viewerId?: string;
}

export interface RecipeOwnerQuery extends PaginationQuery {
  ownerId: string;
  viewerId?: string;
}

export interface RecipeOwnership {
  ownerId: string;
  thumb: string | null;
}

export interface CreateRecipeIngredientInput {
  ingredientId: string;
  measure: string;
}

export interface CreateRecipeInput {
  id: string;
  title: string;
  categoryId: string;
  areaId: string;
  instructions: string;
  description: string;
  thumb: string;
  time: number;
  ownerId: string;
  ingredients: CreateRecipeIngredientInput[];
}

export interface RecipeRepository {
  findFiltered(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>>;
  findById(id: string, viewerId?: string): Promise<RecipeEntity | null>;
  findPopular(limit: number, viewerId?: string): Promise<RecipeEntity[]>;
  findByOwner(query: RecipeOwnerQuery): Promise<PaginatedResult<RecipeEntity>>;
  findOwnership(id: string): Promise<RecipeOwnership | null>;
  create(input: CreateRecipeInput): Promise<RecipeEntity>;
  deleteOwned(id: string, ownerId: string): Promise<boolean>;
}
