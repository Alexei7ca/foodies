import { IngredientEntity } from '../../../domain/entities/catalog.entity';
import { CatalogRepository } from '../../../domain/repositories/catalog-repository.interface';

export class GetIngredientsUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(): Promise<IngredientEntity[]> {
    return this.catalogRepository.findAllIngredients();
  }
}
