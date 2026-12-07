import { UserRepository } from '../../../domain/repositories/user-repository.interface';

export class LogoutUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(userId: string): Promise<void> {
    await this.userRepository.updateToken(userId, null);
  }
}
