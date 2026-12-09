import { Prisma, PrismaClient } from '@prisma/client';
import { RecipeEntity } from '../../domain/entities/recipe.entity';
import { RecipeNotFoundError } from '../../domain/errors/app-error';
import {
  FavoriteRecipesQuery,
  FavoriteRepository,
} from '../../domain/repositories/favorite-repository.interface';
import { PaginatedResult } from '../../domain/types/pagination';
import {
  paginationArgs,
  recipeSummaryInclude,
  toPaginatedResult,
  toRecipeEntity,
} from './prisma-recipe.mapper';

const FOREIGN_KEY_VIOLATION = 'P2003';

const FAVORITES_ORDER: Prisma.UserFavoriteOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { recipeId: 'asc' },
];

export class PrismaFavoriteRepository implements FavoriteRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async add(userId: string, recipeId: string): Promise<boolean> {
    try {
      const { count } = await this.prisma.userFavorite.createMany({
        data: [{ userId, recipeId }],
        skipDuplicates: true,
      });

      return count > 0;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === FOREIGN_KEY_VIOLATION
      ) {
        throw new RecipeNotFoundError();
      }

      throw error;
    }
  }

  async remove(userId: string, recipeId: string): Promise<void> {
    await this.prisma.userFavorite.deleteMany({ where: { userId, recipeId } });
  }

  async findRecipes(query: FavoriteRecipesQuery): Promise<PaginatedResult<RecipeEntity>> {
    const { userId, page, limit } = query;
    const where: Prisma.UserFavoriteWhereInput = { userId };

    const [favorites, total] = await this.prisma.$transaction([
      this.prisma.userFavorite.findMany({
        where,
        include: { recipe: { include: recipeSummaryInclude(userId) } },
        orderBy: FAVORITES_ORDER,
        ...paginationArgs(page, limit),
      }),
      this.prisma.userFavorite.count({ where }),
    ]);

    return toPaginatedResult(
      favorites.map((favorite) => toRecipeEntity(favorite.recipe)),
      total,
      page,
      limit,
    );
  }
}
