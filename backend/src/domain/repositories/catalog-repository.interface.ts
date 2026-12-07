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
}
