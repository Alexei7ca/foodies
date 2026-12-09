import { UserEntity, UserProfileStats } from '../entities/user.entity';

export interface CreateUserInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

export interface UserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(input: CreateUserInput): Promise<UserEntity>;
  updateToken(userId: string, token: string | null): Promise<void>;
  updateAvatar(userId: string, avatarUrl: string): Promise<UserEntity>;
  getProfileStats(userId: string): Promise<UserProfileStats>;
  existsById(id: string): Promise<boolean>;
}
