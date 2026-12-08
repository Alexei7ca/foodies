import { RootState } from '../store';
import { createSelector } from '@reduxjs/toolkit';

export const selectCategories = (state: RootState) => state.catalog.categories;
export const selectAreas = (state: RootState) => state.catalog.areas;
export const selectIngredients = (state: RootState) => state.catalog.ingredients;
export const selectTestimonials = (state: RootState) => state.catalog.testimonials;
export const selectCatalogLoading = (state: RootState) => state.catalog.isLoading;

export const selectIngredientOptions = createSelector([selectIngredients], (ingredients) =>
  ingredients.map(({ id, name }) => ({
    value: id,
    label: name,
  })),
);

export const selectAreaOptions = createSelector([selectAreas], (areas) =>
  areas.map(({ id, name }) => ({
    value: id,
    label: name,
  })),
);
