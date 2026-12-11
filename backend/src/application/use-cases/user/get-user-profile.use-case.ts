import { UserNotFoundError } from '../../../domain/errors/app-error';
import { FollowerRepository } from '../../../domain/repositories/follower-repository.interface';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { UserProfileDto } from '../../dtos/user-profile.dto';

export class GetUserProfileUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly followers: FollowerRepository,
  ) {}

  async execute(viewerId: string, userId: string): Promise<UserProfileDto> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    const [stats, isFollowing] = await Promise.all([
      this.users.getProfileStats(userId),
      this.followers.isFollowing(viewerId, userId),
    ]);

    return {
      id: user.id,
      avatar: user.avatar,
      name: user.name,
      email: user.email,
      recipesCount: stats.recipesCount,
      followersCount: stats.followersCount,
      isFollowing,
    };
  }
}
