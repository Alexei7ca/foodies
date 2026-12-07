import {
  AreaItem,
  CategoryItem,
  IngredientItem,
  ListResponse,
  TestimonialItem,
} from '../types/api.types';
import { apiClient } from './api-client';

export const catalogApi = {
  async getCategories(): Promise<CategoryItem[]> {
    const { data } = await apiClient.get<ListResponse<CategoryItem>>('/categories');
    return data.items;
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
};
