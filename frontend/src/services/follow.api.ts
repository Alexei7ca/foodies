import type { FollowListItem, Paginated } from '../types/user.types';
import { apiClient } from './api-client';

export const followApi = {
  async getFollowers(
    userId: string,
    page: number,
    limit: number,
  ): Promise<Paginated<FollowListItem>> {
    const { data } = await apiClient.get<Paginated<FollowListItem>>(`/users/${userId}/followers`, {
      params: { page, limit },
    });
    return data;
  },

  async getFollowing(page: number, limit: number): Promise<Paginated<FollowListItem>> {
    const { data } = await apiClient.get<Paginated<FollowListItem>>('/users/following', {
      params: { page, limit },
    });
    return data;
  },

  async follow(userId: string): Promise<void> {
    await apiClient.post(`/users/${userId}/follow`);
  },

  async unfollow(userId: string): Promise<void> {
    await apiClient.delete(`/users/${userId}/follow`);
  },
};
