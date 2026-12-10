import type { RecipesResponse } from '../types/api.types';
import { apiClient } from './api-client';

async function getPage(url: string, page: number, limit: number): Promise<RecipesResponse> {
  const { data } = await apiClient.get<RecipesResponse>(url, { params: { page, limit } });
  return data;
}

export const profileRecipesApi = {
  getOwn(page: number, limit: number): Promise<RecipesResponse> {
    return getPage('/recipes/own', page, limit);
  },

  getFavorites(page: number, limit: number): Promise<RecipesResponse> {
    return getPage('/recipes/favorites', page, limit);
  },

  getByUser(userId: string, page: number, limit: number): Promise<RecipesResponse> {
    return getPage(`/recipes/users/${userId}`, page, limit);
  },

  async deleteRecipe(id: string): Promise<void> {
    await apiClient.delete(`/recipes/${id}`);
  },

  async removeFavorite(id: string): Promise<void> {
    await apiClient.delete(`/recipes/${id}/favorites`);
  },
};
