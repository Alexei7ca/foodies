import { RecipeEntity } from '../entities/recipe.entity';

export interface RecipeFilterQuery {
  category?: string;
  area?: string;
  ingredient?: string;
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RecipeRepository {
  findFiltered(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>>;
  findById(id: string): Promise<RecipeEntity | null>;
  findPopular(limit: number): Promise<RecipeEntity[]>;
}
