import { useEffect, useState } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { catalogApi } from '../../services/catalog.api';
import { CategoryItem } from '../../types/api.types';
import SectionTitle from '../section-title';
import { Loader } from '../loader/loader';
import CategoryCard from '../category-card';
import SubTitle from '../sub-title';
import css from './сategories.module.css';

interface CategoriesProps {
  onSelectCategory: (id: string) => void;
}

const CATEGORY_IMAGES: Record<string, string> = {
  beef: '/images/beef.png',
  breakfast: '/images/breakfast.png',
  dessert: '/images/desserts.png',
  lamb: '/images/lamb.png',
  goat: '/images/goat.png',
  miscellaneous: '/images/miscellaneous.png',
  pasta: '/images/pasta.png',
  pork: '/images/pork.png',
  seafood: '/images/seafood.png',
  side: '/images/side.png',
  starter: '/images/starter.png',
  chicken: '/images/chicken.png',
  vegan: '/images/vegan.png',
  vegetarian: '/images/vegetarian.png',
  soup: '/images/soup.png',
};

const CATEGORY_ORDER: Record<string, number> = {
  beef: 1,
  breakfast: 2,
  dessert: 3,
  lamb: 4,
  goat: 5,
  miscellaneous: 6,
  pasta: 7,
  pork: 8,
  seafood: 9,
  side: 10,
  starter: 11,
  chicken: 12,
  vegan: 13,
  vegetarian: 14,
  soup: 15,
};

const INITIAL_VISIBLE_COUNT = 11;

const Categories = ({ onSelectCategory }: CategoriesProps) => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        const items = await catalogApi.getCategories();

        if (items.length > 0) {
          const sorted = [...items].sort((a, b) => {
            const orderA = CATEGORY_ORDER[a.name.toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
            const orderB = CATEGORY_ORDER[b.name.toLowerCase()] ?? Number.MAX_SAFE_INTEGER;
            return orderA - orderB;
          });

          setCategories(sorted);
        }
      } catch {
        toast.error('Failed to fetch categories');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const visibleCategories = showAll ? categories : categories.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section className={clsx('container', css.wrapper)}>
      <SectionTitle text="categories" />
      <SubTitle text="Discover a limitless world of culinary possibilities and enjoy exquisite recipes that combine taste, style and the warm atmosphere of the kitchen." />

      {isLoading ? (
        <Loader />
      ) : (
        <ul className={css.grid}>
          {visibleCategories.map((category) => (
            <li key={category.id} className={css.gridItem}>
              <CategoryCard
                id={category.id}
                name={category.name}
                image={CATEGORY_IMAGES[category.name.toLowerCase()]}
                onSelect={onSelectCategory}
              />
            </li>
          ))}

          {!showAll && categories.length > INITIAL_VISIBLE_COUNT && (
            <li className={css.gridItem}>
              <button
                type="button"
                className={css.allCategoriesBtn}
                onClick={() => setShowAll(true)}
              >
                ALL CATEGORIES
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  );
};

export default Categories;
