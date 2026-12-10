import { FollowResultDto } from '../../dtos/follow.dto';
import { BadRequestError, UserNotFoundError } from '../../../domain/errors/app-error';
import { FollowerRepository } from '../../../domain/repositories/follower-repository.interface';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';

export class FollowUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly followerRepository: FollowerRepository,
  ) {}

  async execute(followerId: string, followingId: string): Promise<FollowResultDto> {
    if (followerId === followingId) {
      throw new BadRequestError('You cannot follow yourself');
    }

    const exists = await this.userRepository.existsById(followingId);

    if (!exists) {
      throw new UserNotFoundError();
    }

    const created = await this.followerRepository.follow(followerId, followingId);

    return {
      created,
      status: { userId: followingId, isFollowing: true },
    };
  }
}
