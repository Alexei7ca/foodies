import { UserNotFoundError } from '../../../domain/errors/app-error';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { CurrentUserProfileDto } from '../../dtos/user-profile.dto';

export class GetCurrentUserUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<CurrentUserProfileDto> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    const stats = await this.users.getProfileStats(userId);

    return {
      id: user.id,
      avatar: user.avatar,
      name: user.name,
      email: user.email,
      ...stats,
    };
  }
}
