import { BadRequestError, UserNotFoundError } from '../../../domain/errors/app-error';
import { FollowerRepository } from '../../../domain/repositories/follower-repository.interface';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';

export class UnfollowUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly followerRepository: FollowerRepository,
  ) {}

  async execute(followerId: string, followingId: string): Promise<void> {
    if (followerId === followingId) {
      throw new BadRequestError('You cannot unfollow yourself');
    }

    const exists = await this.userRepository.existsById(followingId);

    if (!exists) {
      throw new UserNotFoundError();
    }

    await this.followerRepository.unfollow(followerId, followingId);
  }
}
