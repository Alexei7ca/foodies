import { UnauthorizedError } from '../../../domain/errors/app-error';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { AuthUserDto } from '../../dtos/auth.dto';
import { TokenService } from '../../ports/token-service.interface';

export class AuthenticateTokenUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(token: string): Promise<AuthUserDto> {
    const payload = this.tokenService.verify(token);
    const user = await this.userRepository.findById(payload.sub);

    if (!user || !user.token || user.token !== token) {
      throw new UnauthorizedError('Invalid or revoked authentication token');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    };
  }
}
