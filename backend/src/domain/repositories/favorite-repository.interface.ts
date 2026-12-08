import { RecipeEntity } from '../entities/recipe.entity';
import { PaginatedResult, PaginationQuery } from '../types/pagination';

export interface FavoriteRecipesQuery extends PaginationQuery {
  userId: string;
}

export interface FavoriteRepository {
  add(userId: string, recipeId: string): Promise<boolean>;
  remove(userId: string, recipeId: string): Promise<void>;
  findRecipes(query: FavoriteRecipesQuery): Promise<PaginatedResult<RecipeEntity>>;
}
