import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import { NotFoundError } from '../../../domain/errors/app-error';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';

export class GetRecipeByIdUseCase {
  constructor(private readonly recipeRepository: RecipeRepository) {}

  async execute(id: string): Promise<RecipeEntity> {
    const recipe = await this.recipeRepository.findById(id);

    if (!recipe) {
      throw new NotFoundError('Recipe not found');
    }

    return recipe;
  }
}
