import { createSlice } from '@reduxjs/toolkit';
import { AreaItem, CategoryItem, IngredientItem, TestimonialItem } from '../../types/api.types';
import {
  fetchAreas,
  fetchCategories,
  fetchIngredients,
  fetchTestimonials,
} from './catalog-operations';

export interface CatalogState {
  categories: CategoryItem[];
  areas: AreaItem[];
  ingredients: IngredientItem[];
  testimonials: TestimonialItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: CatalogState = {
  categories: [],
  areas: [],
  ingredients: [],
  testimonials: [],
  isLoading: false,
  error: null,
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Failed to load categories';
      })
      .addCase(fetchAreas.fulfilled, (state, action) => {
        state.areas = action.payload;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.ingredients = action.payload;
      })
      .addCase(fetchTestimonials.fulfilled, (state, action) => {
        state.testimonials = action.payload;
      });
  },
});

export const catalogReducer = catalogSlice.reducer;
