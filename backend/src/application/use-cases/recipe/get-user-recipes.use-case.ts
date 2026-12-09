import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import { NotFoundError } from '../../../domain/errors/app-error';
import {
  RecipeOwnerQuery,
  RecipeRepository,
} from '../../../domain/repositories/recipe-repository.interface';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { PaginatedResult } from '../../../domain/types/pagination';

export class GetUserRecipesUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(query: RecipeOwnerQuery): Promise<PaginatedResult<RecipeEntity>> {
    const [owner, recipes] = await Promise.all([
      this.userRepository.findById(query.ownerId),
      this.recipeRepository.findByOwner(query),
    ]);

    if (!owner) {
      throw new NotFoundError('User not found');
    }

    return recipes;
  }
}
