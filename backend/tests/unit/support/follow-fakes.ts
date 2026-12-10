import { Mocked, vi } from 'vitest';
import { FollowListItem } from '../../../src/domain/entities/follow.entity';
import { FollowerRepository } from '../../../src/domain/repositories/follower-repository.interface';
import { PaginatedResult } from '../../../src/domain/types/pagination';

// 24-character hex ids required by the shared `hexId` request validator.
const hexId = (char: string): string => char.repeat(24);

export const FOLLOWER_ID = hexId('a');
export const TARGET_ID = hexId('b');

export function buildFollowListItem(overrides: Partial<FollowListItem> = {}): FollowListItem {
  return {
    id: TARGET_ID,
    name: 'Target user',
    avatar: null,
    recipesCount: 0,
    latestRecipes: [],
    isFollowing: false,
    ...overrides,
  };
}

export function buildFollowPage(
  items: FollowListItem[] = [],
  overrides: Partial<PaginatedResult<FollowListItem>> = {},
): PaginatedResult<FollowListItem> {
  return {
    items,
    total: items.length,
    page: 1,
    limit: 12,
    totalPages: items.length === 0 ? 0 : 1,
    ...overrides,
  };
}

export function createFollowerRepositoryFake(): Mocked<FollowerRepository> {
  return {
    isFollowing: vi.fn<FollowerRepository['isFollowing']>(),
    follow: vi.fn<FollowerRepository['follow']>(),
    unfollow: vi.fn<FollowerRepository['unfollow']>(),
    findFollowers: vi.fn<FollowerRepository['findFollowers']>(),
    findFollowing: vi.fn<FollowerRepository['findFollowing']>(),
  };
}
