import { RootState } from '../store';

export const selectCategories = (state: RootState) => state.catalog.categories;
export const selectAreas = (state: RootState) => state.catalog.areas;
export const selectIngredients = (state: RootState) => state.catalog.ingredients;
export const selectTestimonials = (state: RootState) => state.catalog.testimonials;
export const selectCatalogLoading = (state: RootState) => state.catalog.isLoading;
