import { ConflictError } from '../../../domain/errors/app-error';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { AuthResponseDto, RegisterInputDto } from '../../dtos/auth.dto';
import { IdGenerator } from '../../ports/id-generator.interface';
import { PasswordHasher } from '../../ports/password-hasher.interface';
import { TokenService } from '../../ports/token-service.interface';

export class RegisterUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: RegisterInputDto): Promise<AuthResponseDto> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new ConflictError('Email is already in use');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const createdUser = await this.userRepository.create({
      id: this.idGenerator.generate(),
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    const token = this.tokenService.sign({
      sub: createdUser.id,
      email: createdUser.email,
    });

    await this.userRepository.updateToken(createdUser.id, token);

    return {
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        avatar: createdUser.avatar,
      },
    };
  }
}
