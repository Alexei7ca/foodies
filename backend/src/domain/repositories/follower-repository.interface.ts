import { FollowerListQuery, FollowListItem } from '../entities/follow.entity';
import { PaginatedResult } from '../types/pagination';

export interface FollowerRepository {
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  follow(followerId: string, followingId: string): Promise<boolean>;
  unfollow(followerId: string, followingId: string): Promise<void>;
  findFollowers(query: FollowerListQuery): Promise<PaginatedResult<FollowListItem>>;
  findFollowing(query: FollowerListQuery): Promise<PaginatedResult<FollowListItem>>;
}
