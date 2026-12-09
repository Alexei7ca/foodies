import { CreateRecipeIngredientInput } from '../../domain/repositories/recipe-repository.interface';

export interface CreateRecipeInputDto {
  ownerId: string;
  title: string;
  description: string;
  instructions: string;
  categoryId: string;
  areaId: string;
  time: number;
  ingredients: CreateRecipeIngredientInput[];
  image: Buffer;
}

export interface FavoriteStatusDto {
  recipeId: string;
  isFavorite: boolean;
}

export interface AddFavoriteResultDto {
  created: boolean;
  status: FavoriteStatusDto;
}
