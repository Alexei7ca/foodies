import { createAsyncThunk } from '@reduxjs/toolkit';
import { catalogApi } from '../../services/catalog.api';
import { AreaItem, CategoryItem, IngredientItem, TestimonialItem } from '../../types/api.types';
import { extractApiErrorMessage } from '../../utils/error-message';
import { RootState } from '../store.ts';

export const fetchCategories = createAsyncThunk<
  CategoryItem[],
  void,
  { rejectValue: string; state: RootState }
>(
  'catalog/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getCategories();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load categories'));
    }
  },
  {
    condition: (_, { getState }) => getState().catalog.categories.length === 0,
  },
);

export const fetchAreas = createAsyncThunk<
  AreaItem[],
  void,
  { rejectValue: string; state: RootState }
>(
  'catalog/fetchAreas',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getAreas();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load areas'));
    }
  },
  {
    condition: (_, { getState }) => getState().catalog.areas.length === 0,
  },
);

export const fetchIngredients = createAsyncThunk<
  IngredientItem[],
  void,
  { rejectValue: string; state: RootState }
>(
  'catalog/fetchIngredients',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getIngredients();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load ingredients'));
    }
  },
  {
    condition: (_, { getState }) => getState().catalog.ingredients.length === 0,
  },
);

export const fetchTestimonials = createAsyncThunk<
  TestimonialItem[],
  void,
  { rejectValue: string; state: RootState }
>(
  'catalog/fetchTestimonials',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getTestimonials();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load testimonials'));
    }
  },
  {
    condition: (_, { getState }) => getState().catalog.testimonials.length === 0,
  },
);
