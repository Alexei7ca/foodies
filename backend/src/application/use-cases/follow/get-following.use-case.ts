import { FollowListItemDto } from '../../dtos/follow.dto';
import { FollowerListQuery } from '../../../domain/entities/follow.entity';
import { UserNotFoundError } from '../../../domain/errors/app-error';
import { FollowerRepository } from '../../../domain/repositories/follower-repository.interface';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { PaginatedResult } from '../../../domain/types/pagination';

export class GetFollowingUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly followerRepository: FollowerRepository,
  ) {}

  async execute(query: FollowerListQuery): Promise<PaginatedResult<FollowListItemDto>> {
    const exists = await this.userRepository.existsById(query.userId);

    if (!exists) {
      throw new UserNotFoundError();
    }

    return this.followerRepository.findFollowing(query);
  }
}
