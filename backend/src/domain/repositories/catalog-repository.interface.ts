import {
  AreaEntity,
  CategoryEntity,
  IngredientEntity,
  TestimonialEntity,
} from '../entities/catalog.entity';

export interface CatalogRepository {
  findAllCategories(): Promise<CategoryEntity[]>;
  findAllAreas(): Promise<AreaEntity[]>;
  findAllIngredients(): Promise<IngredientEntity[]>;
  findAllTestimonials(): Promise<TestimonialEntity[]>;
  categoryExists(id: string): Promise<boolean>;
  areaExists(id: string): Promise<boolean>;
  findMissingIngredientIds(ids: string[]): Promise<string[]>;
}
