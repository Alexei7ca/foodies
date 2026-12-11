export interface UserProfileCounts {
  recipes: number;
  favorites?: number;
  followers: number;
  following?: number;
}

export type ProfileCounter = keyof UserProfileCounts;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  counts: UserProfileCounts;
  /** Only for another user's profile: does the signed-in user follow them. */
  isFollowing?: boolean;
}

export interface FollowRecipePreview {
  id: string;
  title: string;
  thumb: string | null;
}

export interface FollowListItem {
  id: string;
  name: string;
  avatar: string | null;
  recipesCount: number;
  latestRecipes: FollowRecipePreview[];
  isFollowing: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
