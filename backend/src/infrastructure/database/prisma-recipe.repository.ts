import { Prisma, PrismaClient } from '@prisma/client';
import { RecipeEntity } from '../../domain/entities/recipe.entity';
import {
  PaginatedResult,
  RecipeFilterQuery,
  RecipeRepository,
} from '../../domain/repositories/recipe-repository.interface';

const recipeSummaryInclude = {
  category: true,
  area: true,
  owner: { select: { id: true, name: true, avatar: true } },
} satisfies Prisma.RecipeInclude;

type RecipeRecord = Prisma.RecipeGetPayload<{ include: typeof recipeSummaryInclude }> & {
  recipeIngredients?: Prisma.RecipeIngredientGetPayload<{ include: { ingredient: true } }>[];
  _count?: { favoritedBy: number };
};

const stableOrder: Prisma.RecipeOrderByWithRelationInput[] = [{ createdAt: 'desc' }, { id: 'asc' }];

function toRecipeEntity(record: RecipeRecord): RecipeEntity {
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
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export class PrismaRecipeRepository implements RecipeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findFiltered(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>> {
    const { category, area, ingredient, page, limit } = query;
    const where: Prisma.RecipeWhereInput = {
      categoryId: category,
      areaId: area,
      recipeIngredients: ingredient ? { some: { ingredientId: ingredient } } : undefined,
    };

    const [records, total] = await this.prisma.$transaction([
      this.prisma.recipe.findMany({
        where,
        include: recipeSummaryInclude,
        orderBy: stableOrder,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.recipe.count({ where }),
    ]);

    return {
      items: records.map(toRecipeEntity),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string): Promise<RecipeEntity | null> {
    const record = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ...recipeSummaryInclude,
        recipeIngredients: { include: { ingredient: true } },
      },
    });

    return record ? toRecipeEntity(record) : null;
  }

  async findPopular(limit: number): Promise<RecipeEntity[]> {
    const records = await this.prisma.recipe.findMany({
      include: {
        ...recipeSummaryInclude,
        _count: { select: { favoritedBy: true } },
      },
      orderBy: { favoritedBy: { _count: 'desc' } },
      take: limit,
    });

    return records.map(toRecipeEntity);
  }
}
