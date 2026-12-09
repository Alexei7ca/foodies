export const RECIPE_IMAGE_FOLDER = 'foodies/recipes';

export function recipeImagePublicId(recipeId: string): string {
  return `${RECIPE_IMAGE_FOLDER}/${recipeId}`;
}
