import { createAsyncThunk } from '@reduxjs/toolkit';
import { catalogApi } from '../../services/catalog.api';
import { AreaItem, CategoryItem, IngredientItem, TestimonialItem } from '../../types/api.types';
import { extractApiErrorMessage } from '../../utils/error-message';

export const fetchCategories = createAsyncThunk<CategoryItem[], void, { rejectValue: string }>(
  'catalog/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getCategories();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load categories'));
    }
  },
);

export const fetchAreas = createAsyncThunk<AreaItem[], void, { rejectValue: string }>(
  'catalog/fetchAreas',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getAreas();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load areas'));
    }
  },
);

export const fetchIngredients = createAsyncThunk<IngredientItem[], void, { rejectValue: string }>(
  'catalog/fetchIngredients',
  async (_, { rejectWithValue }) => {
    try {
      return await catalogApi.getIngredients();
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to load ingredients'));
    }
  },
);

export const fetchTestimonials = createAsyncThunk<
  TestimonialItem[],
  void,
  { rejectValue: string }
>('catalog/fetchTestimonials', async (_, { rejectWithValue }) => {
  try {
    return await catalogApi.getTestimonials();
  } catch (error) {
    return rejectWithValue(extractApiErrorMessage(error, 'Failed to load testimonials'));
  }
});
