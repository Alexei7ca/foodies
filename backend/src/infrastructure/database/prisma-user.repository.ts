import { PrismaClient } from '@prisma/client';
import { UserEntity, UserProfileStats } from '../../domain/entities/user.entity';
import {
  CreateUserInput,
  UserRepository,
} from '../../domain/repositories/user-repository.interface';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<UserEntity | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    return this.prisma.user.create({
      data: {
        id: input.id,
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
      },
    });
  }

  async updateToken(userId: string, token: string | null): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { token },
    });
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<UserEntity> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
    });
  }

  async getProfileStats(userId: string): Promise<UserProfileStats> {
    const [recipesCount, favoritesCount, followersCount, followingCount] = await Promise.all([
      this.prisma.recipe.count({ where: { ownerId: userId } }),
      this.prisma.userFavorite.count({ where: { userId } }),
      this.prisma.userFollower.count({ where: { followingId: userId } }),
      this.prisma.userFollower.count({ where: { followerId: userId } }),
    ]);

    return {
      recipesCount,
      favoritesCount,
      followersCount,
      followingCount,
    };
  }

  async existsById(id: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    return user !== null;
  }
}
