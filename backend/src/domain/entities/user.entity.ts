export interface UserEntity {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  avatar: string | null;
  token: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfileStats {
  recipesCount: number;
  favoritesCount: number;
  followersCount: number;
  followingCount: number;
}
