import { Prisma, PrismaClient } from '@prisma/client';
import { RecipeEntity } from '../../domain/entities/recipe.entity';
import {
  CreateRecipeInput,
  RecipeFilterQuery,
  RecipeOwnerQuery,
  RecipeOwnership,
  RecipeRepository,
} from '../../domain/repositories/recipe-repository.interface';
import { PaginatedResult } from '../../domain/types/pagination';
import {
  paginationArgs,
  RECIPE_INGREDIENTS_INCLUDE,
  RECIPE_LIST_ORDER,
  recipeSummaryInclude,
  toPaginatedResult,
  toRecipeEntity,
} from './prisma-recipe.mapper';

const POPULAR_ORDER: Prisma.RecipeOrderByWithRelationInput[] = [
  { favoritedBy: { _count: 'desc' } },
  ...RECIPE_LIST_ORDER,
];

export class PrismaRecipeRepository implements RecipeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findFiltered(query: RecipeFilterQuery): Promise<PaginatedResult<RecipeEntity>> {
    const { category, area, ingredient, page, limit, viewerId } = query;
    const where: Prisma.RecipeWhereInput = {
      categoryId: category,
      areaId: area,
      recipeIngredients: ingredient ? { some: { ingredientId: ingredient } } : undefined,
    };

    return this.findPage(where, page, limit, viewerId);
  }

  async findByOwner(query: RecipeOwnerQuery): Promise<PaginatedResult<RecipeEntity>> {
    return this.findPage({ ownerId: query.ownerId }, query.page, query.limit, query.viewerId);
  }

  async findById(id: string, viewerId?: string): Promise<RecipeEntity | null> {
    const record = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        ...recipeSummaryInclude(viewerId),
        recipeIngredients: RECIPE_INGREDIENTS_INCLUDE,
      },
    });

    return record ? toRecipeEntity(record) : null;
  }

  async findPopular(limit: number, viewerId?: string): Promise<RecipeEntity[]> {
    const records = await this.prisma.recipe.findMany({
      include: {
        ...recipeSummaryInclude(viewerId),
        _count: { select: { favoritedBy: true } },
      },
      orderBy: POPULAR_ORDER,
      take: limit,
    });

    return records.map(toRecipeEntity);
  }

  async findOwnership(id: string): Promise<RecipeOwnership | null> {
    return this.prisma.recipe.findUnique({
      where: { id },
      select: { ownerId: true, thumb: true },
    });
  }

  async create(input: CreateRecipeInput): Promise<RecipeEntity> {
    const record = await this.prisma.recipe.create({
      data: {
        id: input.id,
        title: input.title,
        categoryId: input.categoryId,
        areaId: input.areaId,
        instructions: input.instructions,
        description: input.description,
        thumb: input.thumb,
        preview: null,
        time: input.time,
        ownerId: input.ownerId,
        recipeIngredients: { createMany: { data: input.ingredients } },
      },
      include: {
        ...recipeSummaryInclude(input.ownerId),
        recipeIngredients: RECIPE_INGREDIENTS_INCLUDE,
      },
    });

    return toRecipeEntity(record);
  }

  async deleteOwned(id: string, ownerId: string): Promise<boolean> {
    const { count } = await this.prisma.recipe.deleteMany({ where: { id, ownerId } });
    return count > 0;
  }

  private async findPage(
    where: Prisma.RecipeWhereInput,
    page: number,
    limit: number,
    viewerId?: string,
  ): Promise<PaginatedResult<RecipeEntity>> {
    const [records, total] = await this.prisma.$transaction([
      this.prisma.recipe.findMany({
        where,
        include: recipeSummaryInclude(viewerId),
        orderBy: RECIPE_LIST_ORDER,
        ...paginationArgs(page, limit),
      }),
      this.prisma.recipe.count({ where }),
    ]);

    return toPaginatedResult(records.map(toRecipeEntity), total, page, limit);
  }
}
