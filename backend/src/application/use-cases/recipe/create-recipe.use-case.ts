import { RecipeEntity } from '../../../domain/entities/recipe.entity';
import { BadRequestError } from '../../../domain/errors/app-error';
import { CatalogRepository } from '../../../domain/repositories/catalog-repository.interface';
import { RecipeRepository } from '../../../domain/repositories/recipe-repository.interface';
import { RECIPE_IMAGE_FOLDER } from '../../constants/recipe-media.constants';
import { CreateRecipeInputDto } from '../../dtos/recipe.dto';
import { IdGenerator } from '../../ports/id-generator.interface';
import { Logger } from '../../ports/logger.interface';
import { StorageService } from '../../ports/storage-service.interface';

export class CreateRecipeUseCase {
  constructor(
    private readonly recipeRepository: RecipeRepository,
    private readonly catalogRepository: CatalogRepository,
    private readonly storageService: StorageService,
    private readonly idGenerator: IdGenerator,
    private readonly logger: Logger,
  ) {}

  async execute(input: CreateRecipeInputDto): Promise<RecipeEntity> {
    await this.assertReferencesExist(input);

    const recipeId = this.idGenerator.generate();
    const upload = await this.storageService.uploadImage({
      buffer: input.image,
      folder: RECIPE_IMAGE_FOLDER,
      fileName: recipeId,
    });

    try {
      return await this.recipeRepository.create({
        id: recipeId,
        title: input.title,
        categoryId: input.categoryId,
        areaId: input.areaId,
        instructions: input.instructions,
        description: input.description,
        thumb: upload.url,
        time: input.time,
        ownerId: input.ownerId,
        ingredients: input.ingredients,
      });
    } catch (error) {
      await this.discardUpload(upload.publicId);
      throw error;
    }
  }

  private async assertReferencesExist(input: CreateRecipeInputDto): Promise<void> {
    const [categoryExists, areaExists, missingIngredientIds] = await Promise.all([
      this.catalogRepository.categoryExists(input.categoryId),
      this.catalogRepository.areaExists(input.areaId),
      this.catalogRepository.findMissingIngredientIds(
        input.ingredients.map((ingredient) => ingredient.ingredientId),
      ),
    ]);

    const details = [
      ...(categoryExists ? [] : [{ path: 'body.categoryId', message: 'Category not found' }]),
      ...(areaExists ? [] : [{ path: 'body.areaId', message: 'Area not found' }]),
      ...missingIngredientIds.map((id) => ({
        path: 'body.ingredients',
        message: `Ingredient ${id} not found`,
      })),
    ];

    if (details.length > 0) {
      throw new BadRequestError('Validation failed', details);
    }
  }

  private async discardUpload(publicId: string): Promise<void> {
    try {
      await this.storageService.deleteImage(publicId);
    } catch (cleanupError) {
      this.logger.error(`Failed to delete orphaned recipe image ${publicId}`, cleanupError);
    }
  }
}
