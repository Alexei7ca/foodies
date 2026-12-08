import Hero from '../components/hero';
import Categories from '../components/сategories';
import { useSearchParams } from 'react-router-dom';
import Recipes from '../components/recipes';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get('category');
  const selectedCategoryName = searchParams.get('categoryName') ?? undefined;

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
    </>
  );
}
