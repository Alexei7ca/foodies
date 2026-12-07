import { TestimonialEntity } from '../../../domain/entities/catalog.entity';
import { CatalogRepository } from '../../../domain/repositories/catalog-repository.interface';

export class GetTestimonialsUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  async execute(): Promise<TestimonialEntity[]> {
    return this.catalogRepository.findAllTestimonials();
  }
}
