import { UserProfileStats } from '../../domain/entities/user.entity';
import { AuthUserDto } from './auth.dto';

export interface CurrentUserProfileDto extends AuthUserDto, UserProfileStats {}

export interface UserProfileDto extends AuthUserDto {
  recipesCount: number;
  followersCount: number;
  isFollowing: boolean;
}
