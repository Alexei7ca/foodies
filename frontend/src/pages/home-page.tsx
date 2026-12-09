import { useEffect } from 'react';
import Hero from '../components/hero';
import Categories from '../components/сategories';
import { useSearchParams } from 'react-router-dom';
import Recipes from '../components/recipes';
import { useAppDispatch } from '../hooks/redux-hooks.ts';
import {
  fetchAreas,
  fetchCategories,
  fetchIngredients,
  fetchTestimonials,
} from '../redux/catalog/catalog-operations.ts';
import Testimonials from '../components/testimonials';

export default function HomePage() {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get('category');
  const selectedCategoryName = searchParams.get('categoryName') ?? undefined;

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchIngredients());
    dispatch(fetchAreas());
    dispatch(fetchTestimonials());
  }, [dispatch]);

  const handleSelectCategory = (id: string) => {
    setSearchParams({ category: id });
  };

  const handleBackToCategories = () => {
    setSearchParams({});
  };

  return (
    <>
      <Hero />

      {selectedCategoryId ? (
        <Recipes
          key={selectedCategoryId}
          categoryId={selectedCategoryId}
          categoryName={selectedCategoryName}
          onBack={handleBackToCategories}
        />
      ) : (
        <Categories onSelectCategory={handleSelectCategory} />
      )}

      <Testimonials />
    </>
  );
}
