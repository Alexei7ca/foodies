import { PaginationQuery } from '../types/pagination';

export interface FollowRecipePreview {
  id: string;
  title: string;
  thumb: string | null;
  preview: string | null;
  time: number | null;
  createdAt: Date;
}

export interface FollowListItem {
  id: string;
  name: string;
  avatar: string | null;
  recipesCount: number;
  latestRecipes: FollowRecipePreview[];
  isFollowing: boolean;
}

export interface FollowerListQuery extends PaginationQuery {
  userId: string;
  viewerId: string;
}
