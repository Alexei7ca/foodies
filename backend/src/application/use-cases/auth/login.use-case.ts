import { UnauthorizedError } from '../../../domain/errors/app-error';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { AuthResponseDto, LoginInputDto } from '../../dtos/auth.dto';
import { PasswordHasher } from '../../ports/password-hasher.interface';
import { TokenService } from '../../ports/token-service.interface';

const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

export class LoginUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(input: LoginInputDto): Promise<AuthResponseDto> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user || !user.passwordHash) {
      throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
    }

    const isPasswordValid = await this.passwordHasher.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
    }

    const token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
    });

    await this.userRepository.updateToken(user.id, token);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    };
  }
}
