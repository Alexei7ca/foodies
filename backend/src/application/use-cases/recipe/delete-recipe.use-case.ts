import { ForbiddenError, RecipeNotFoundError } from '../../../domain/errors/app-error';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';
import { recipeImagePublicId } from '../../constants/recipe-media.constants';
import { Logger } from '../../ports/logger.interface';
import { StorageService } from '../../ports/storage-service.interface';

export class DeleteRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly storageService: StorageService,
    private readonly logger: Logger,
  ) {}

  async execute(recipeId: string, userId: string): Promise<void> {
    const ownership = await this.recipeRepository.findOwnership(recipeId);

    if (!ownership) {
      throw new RecipeNotFoundError();
    }

    if (ownership.ownerId !== userId) {
      throw new ForbiddenError('You can delete only your own recipes');
    }

    const deleted = await this.recipeRepository.deleteOwned(recipeId, userId);

    if (!deleted) {
      throw new RecipeNotFoundError();
    }

    const publicId = recipeImagePublicId(recipeId);

    if (ownership.thumb && this.storageService.isManagedImageUrl(ownership.thumb, publicId)) {
      await this.deleteImage(publicId);
    }
  }

  private async deleteImage(publicId: string): Promise<void> {
    try {
      await this.storageService.deleteImage(publicId);
    } catch (error) {
      this.logger.error(`Failed to delete recipe image ${publicId}`, error);
    }
  }
}
