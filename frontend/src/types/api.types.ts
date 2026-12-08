export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CategoryItem {
  id: string;
  name: string;
}

export interface AreaItem {
  id: string;
  name: string;
}

export interface IngredientItem {
  id: string;
  name: string;
  description: string | null;
  img: string | null;
}

export interface TestimonialItem {
  id: string;
  ownerId: string;
  ownerName: string;
  testimonial: string;
}

export interface ListResponse<T> {
  items: T[];
}

export interface ApiErrorResponse {
  status: 'error';
  code: string;
  message: string;
  details?: Array<{ path: string; message: string }>;
}

export interface RecipeOwner {
  id: string;
  name: string;
  avatar?: string | null;
}

export interface RecipeItem {
  id: string;
  title: string;
  description: string;
  thumb: string;
  owner: RecipeOwner;
  isFavorite?: boolean;
}

export interface RecipesResponse {
  recipes: RecipeItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetRecipesParams {
  category?: string;
  ingredient?: string;
  area?: string;
  page?: number;
  limit?: number;
}
