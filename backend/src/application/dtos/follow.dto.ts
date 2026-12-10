import { FollowRecipePreview } from '../../domain/entities/follow.entity';

export type FollowRecipePreviewDto = FollowRecipePreview;

export interface FollowListItemDto {
  id: string;
  name: string;
  avatar: string | null;
  recipesCount: number;
  latestRecipes: FollowRecipePreviewDto[];
  isFollowing: boolean;
}

export interface FollowStatusDto {
  userId: string;
  isFollowing: boolean;
}

export interface FollowResultDto {
  created: boolean;
  status: FollowStatusDto;
}
