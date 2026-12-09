import { Prisma } from '@prisma/client';
import { RecipeEntity } from '../../domain/entities/recipe.entity';
import { PaginatedResult } from '../../domain/types/pagination';

export interface RecipeSummaryInclude {
  category: true;
  area: true;
  owner: { select: { id: true; name: true; avatar: true } };
  favoritedBy: { where: { userId: string | undefined }; select: { userId: true }; take: number };
}

type RecipeSummaryRecord = Prisma.RecipeGetPayload<{ include: RecipeSummaryInclude }>;

type RecipeRecord = RecipeSummaryRecord & {
  recipeIngredients?: Prisma.RecipeIngredientGetPayload<{ include: { ingredient: true } }>[];
  _count?: { favoritedBy: number };
};

export const RECIPE_LIST_ORDER: Prisma.RecipeOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { id: 'asc' },
];

export const RECIPE_INGREDIENTS_INCLUDE = {
  include: { ingredient: true },
} satisfies Prisma.Recipe$recipeIngredientsArgs;

export function recipeSummaryInclude(viewerId?: string): RecipeSummaryInclude {
  const include: RecipeSummaryInclude = {
    category: true,
    area: true,
    owner: { select: { id: true, name: true, avatar: true } },
    favoritedBy: { where: { userId: viewerId }, select: { userId: true }, take: viewerId ? 1 : 0 },
  };

  return include satisfies Prisma.RecipeInclude;
}

export function toRecipeEntity(record: RecipeRecord): RecipeEntity {
  return {
    id: record.id,
    title: record.title,
    categoryId: record.categoryId,
    categoryName: record.category.name,
    areaId: record.areaId,
    areaName: record.area.name,
    instructions: record.instructions,
    description: record.description,
    thumb: record.thumb,
    preview: record.preview,
    time: record.time,
    ownerId: record.ownerId,
    owner: record.owner,
    ingredients: record.recipeIngredients?.map((item) => ({
      ingredientId: item.ingredientId,
      name: item.ingredient.name,
      img: item.ingredient.img,
      measure: item.measure,
    })),
    favoritesCount: record._count?.favoritedBy,
    isFavorite: record.favoritedBy.length > 0,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export function toPaginatedResult<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedResult<T> {
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export function paginationArgs(page: number, limit: number): { skip: number; take: number } {
  return { skip: (page - 1) * limit, take: limit };
}
