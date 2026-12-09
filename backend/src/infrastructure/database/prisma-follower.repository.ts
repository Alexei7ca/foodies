import { Prisma, PrismaClient } from '@prisma/client';
import { FollowListItem, FollowerListQuery } from '../../domain/entities/follow.entity';
import { UserNotFoundError } from '../../domain/errors/app-error';
import { FollowerRepository } from '../../domain/repositories/follower-repository.interface';
import { PaginatedResult } from '../../domain/types/pagination';
import { paginationArgs, toPaginatedResult } from './prisma-recipe.mapper';

const PREVIEW_LIMIT = 3;
const FOREIGN_KEY_VIOLATION = 'P2003';

const PREVIEW_ORDER: Prisma.RecipeOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { id: 'asc' },
];

const FOLLOWERS_ORDER: Prisma.UserFollowerOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { followerId: 'asc' },
];

const FOLLOWING_ORDER: Prisma.UserFollowerOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { followingId: 'asc' },
];

interface UserCardInclude {
  _count: { select: { recipes: true } };
  recipes: {
    orderBy: Prisma.RecipeOrderByWithRelationInput[];
    take: number;
    select: {
      id: true;
      title: true;
      thumb: true;
      preview: true;
      time: true;
      createdAt: true;
    };
  };
  followers: {
    where: { followerId: string };
    take: number;
    select: { followerId: true };
  };
}

type UserCardRecord = Prisma.UserGetPayload<{ include: UserCardInclude }>;

function userCardInclude(viewerId: string): UserCardInclude {
  const include: UserCardInclude = {
    _count: { select: { recipes: true } },
    recipes: {
      orderBy: PREVIEW_ORDER,
      take: PREVIEW_LIMIT,
      select: {
        id: true,
        title: true,
        thumb: true,
        preview: true,
        time: true,
        createdAt: true,
      },
    },
    followers: {
      where: { followerId: viewerId },
      take: 1,
      select: { followerId: true },
    },
  };

  return include satisfies Prisma.UserInclude;
}

function toFollowListItem(user: UserCardRecord): FollowListItem {
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    recipesCount: user._count.recipes,
    latestRecipes: user.recipes.map((recipe) => ({
      id: recipe.id,
      title: recipe.title,
      thumb: recipe.thumb,
      preview: recipe.preview,
      time: recipe.time,
      createdAt: recipe.createdAt,
    })),
    isFollowing: user.followers.length > 0,
  };
}

export class PrismaFollowerRepository implements FollowerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const record = await this.prisma.userFollower.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
      select: { followerId: true },
    });

    return record !== null;
  }

  async follow(followerId: string, followingId: string): Promise<boolean> {
    try {
      const { count } = await this.prisma.userFollower.createMany({
        data: [{ followerId, followingId }],
        skipDuplicates: true,
      });

      return count > 0;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === FOREIGN_KEY_VIOLATION
      ) {
        throw new UserNotFoundError();
      }

      throw error;
    }
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    await this.prisma.userFollower.deleteMany({ where: { followerId, followingId } });
  }

  async findFollowers(query: FollowerListQuery): Promise<PaginatedResult<FollowListItem>> {
    const { userId, viewerId, page, limit } = query;
    const where: Prisma.UserFollowerWhereInput = { followingId: userId };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.userFollower.findMany({
        where,
        include: { follower: { include: userCardInclude(viewerId) } },
        orderBy: FOLLOWERS_ORDER,
        ...paginationArgs(page, limit),
      }),
      this.prisma.userFollower.count({ where }),
    ]);

    return toPaginatedResult(
      rows.map((row) => toFollowListItem(row.follower)),
      total,
      page,
      limit,
    );
  }

  async findFollowing(query: FollowerListQuery): Promise<PaginatedResult<FollowListItem>> {
    const { userId, viewerId, page, limit } = query;
    const where: Prisma.UserFollowerWhereInput = { followerId: userId };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.userFollower.findMany({
        where,
        include: { following: { include: userCardInclude(viewerId) } },
        orderBy: FOLLOWING_ORDER,
        ...paginationArgs(page, limit),
      }),
      this.prisma.userFollower.count({ where }),
    ]);

    return toPaginatedResult(
      rows.map((row) => toFollowListItem(row.following)),
      total,
      page,
      limit,
    );
  }
}
