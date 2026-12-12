import {
  AreaItem,
  CategoryItem,
  FavoriteResponse,
  GetRecipesParams,
  IngredientItem,
  ListResponse,
  RecipeDetails,
  RecipeItem,
  RecipesResponse,
  TestimonialItem,
} from '../types/api.types';
import { apiClient } from './api-client';

export const catalogApi = {
  async getCategories(): Promise<CategoryItem[]> {
    const { data } = await apiClient.get<ListResponse<CategoryItem>>('/categories');
    return data.items;
  },

  async getRecipes(params?: GetRecipesParams): Promise<RecipesResponse> {
    const { data } = await apiClient.get<RecipesResponse>('/recipes', {
      params,
    });
    return data;
  },

  async getAreas(): Promise<AreaItem[]> {
    const { data } = await apiClient.get<ListResponse<AreaItem>>('/areas');
    return data.items;
  },

  async getIngredients(): Promise<IngredientItem[]> {
    const { data } = await apiClient.get<ListResponse<IngredientItem>>('/ingredients');
    return data.items;
  },

  async getTestimonials(): Promise<TestimonialItem[]> {
    const { data } = await apiClient.get<ListResponse<TestimonialItem>>('/testimonials');
    return data.items;
  },

  async addToFavorites(id: string): Promise<FavoriteResponse> {
    const { data } = await apiClient.post<FavoriteResponse>(`/recipes/${id}/favorites`);
    return data;
  },

  async removeFromFavorites(id: string): Promise<void> {
    await apiClient.delete(`/recipes/${id}/favorites`);
  },
  async getRecipeById(id: string): Promise<RecipeDetails> {
    const { data } = await apiClient.get<RecipeDetails>(`/recipes/${id}`);
    return data;
  },

  async getPopularRecipes(limit = 4): Promise<RecipeItem[]> {
    const { data } = await apiClient.get<ListResponse<RecipeItem>>('/recipes/popular', {
      params: { limit },
    });
    return data.items;
  },
};
