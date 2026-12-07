import { CategoryEntity } from '../../../domain/entities/catalog.entity';
import { CatalogRepository } from '../../../domain/repositories/catalog-repository.interface';

export class GetCategoriesUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(): Promise<CategoryEntity[]> {
    return this.catalogRepository.findAllCategories();
  }
}
