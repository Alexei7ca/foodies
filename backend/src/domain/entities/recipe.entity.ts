export interface RecipeIngredientItem {
  ingredientId: string;
  name: string;
  img: string | null;
  measure: string;
}

export interface RecipeAuthorSummary {
  id: string;
  name: string;
  avatar: string | null;
}

export interface RecipeEntity {
  id: string;
  title: string;
  categoryId: string;
  categoryName?: string;
  areaId: string;
  areaName?: string;
  instructions: string;
  description: string;
  thumb: string | null;
  preview: string | null;
  time: number | null;
  ownerId: string;
  owner?: RecipeAuthorSummary;
  ingredients?: RecipeIngredientItem[];
  favoritesCount?: number;
  isFavorite?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
