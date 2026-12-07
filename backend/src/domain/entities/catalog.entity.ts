export interface CategoryEntity {
  id: string;
  name: string;
}

export interface AreaEntity {
  id: string;
  name: string;
}

export interface IngredientEntity {
  id: string;
  name: string;
  description: string | null;
  img: string | null;
}

export interface TestimonialEntity {
  id: string;
  ownerId: string;
  ownerName: string;
  testimonial: string;
}
