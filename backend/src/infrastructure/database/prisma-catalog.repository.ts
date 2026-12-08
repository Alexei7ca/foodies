import { PrismaClient } from '@prisma/client';
import {
  AreaEntity,
  CategoryEntity,
  IngredientEntity,
  TestimonialEntity,
} from '../../domain/entities/catalog.entity';
import { CatalogRepository } from '../../domain/repositories/catalog-repository.interface';

export class PrismaCatalogRepository implements CatalogRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAllCategories(): Promise<CategoryEntity[]> {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findAllAreas(): Promise<AreaEntity[]> {
    return this.prisma.area.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findAllIngredients(): Promise<IngredientEntity[]> {
    return this.prisma.ingredient.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findAllTestimonials(): Promise<TestimonialEntity[]> {
    const records = await this.prisma.testimonial.findMany({
      include: {
        owner: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return records.map((record) => ({
      id: record.id,
      ownerId: record.ownerId,
      ownerName: record.owner.name,
      testimonial: record.testimonial,
    }));
  }

  async categoryExists(id: string): Promise<boolean> {
    const count = await this.prisma.category.count({ where: { id } });
    return count > 0;
  }

  async areaExists(id: string): Promise<boolean> {
    const count = await this.prisma.area.count({ where: { id } });
    return count > 0;
  }

  async findMissingIngredientIds(ids: string[]): Promise<string[]> {
    const found = await this.prisma.ingredient.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    const foundIds = new Set(found.map((ingredient) => ingredient.id));

    return ids.filter((id) => !foundIds.has(id));
  }
}
