import { AreaEntity } from '../../../domain/entities/catalog.entity';
import { CatalogRepository } from '../../../domain/repositories/catalog-repository.interface';

export class GetAreasUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(): Promise<AreaEntity[]> {
    return this.catalogRepository.findAllAreas();
  }
}
