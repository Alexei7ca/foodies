import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import { RecipeNotFoundError } from '../../../domain/errors/app-error';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';

export class GetRecipeByIdUseCase {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  async execute(id: string, viewerId?: string): Promise<RecipeEntity> {
    const recipe = await this.recipeRepository.findById(id, viewerId);

    if (!recipe) {
      throw new RecipeNotFoundError();
    }

    return recipe;
  }
}
