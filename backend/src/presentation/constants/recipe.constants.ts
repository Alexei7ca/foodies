export const RECIPE_LIMITS = {
  titleMax: 255,
  descriptionMax: 200,
  instructionsMax: 1000,
  timeMin: 1,
  timeMax: 10000,
  ingredientsMin: 1,
  ingredientsMax: 50,
  measureMax: 100,
} as const;

export const RECIPE_PAGINATION = {
  pageMin: 1,
  pageMax: 999,
  defaultPage: 1,
  limitMin: 1,
  limitMax: 100,
  defaultLimit: 12,
  defaultPopularLimit: 4,
} as const;
