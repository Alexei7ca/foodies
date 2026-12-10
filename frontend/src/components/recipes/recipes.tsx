import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { catalogApi } from '../../services/catalog.api';
import { RecipeItem } from '../../types/api.types';
import { SectionTitle, SubTitle } from '../ui';
import { Icon } from '../icon/icon';
import RecipeCard from '../recipe-card';
import Pagination from '../pagination';
import CustomSelect from '../custom-select';
import css from './recipes.module.css';
import { useAppSelector } from '../../hooks/redux-hooks.ts';
import {
  selectAreaOptions,
  selectCategories,
  selectIngredientOptions,
} from '../../redux/catalog/catalog-selectors.ts';
import { selectIsLoggedIn } from '../../redux/auth/auth-selectors.ts';

interface RecipesProps {
  categoryId: string;
  categoryName?: string;
  onBack: () => void;
}

interface SelectOption {
  value: string;
  label: string;
}

const Recipes = ({ categoryId, categoryName, onBack }: RecipesProps) => {
  const navigate = useNavigate();

  const categories = useAppSelector(selectCategories);
  const ingredientOptions = useAppSelector(selectIngredientOptions);
  const areaOptions = useAppSelector(selectAreaOptions);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [ingredient, setIngredient] = useState<SelectOption | null>(null);
  const [area, setArea] = useState<SelectOption | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const resolvedCategoryName = useMemo(() => {
    if (categoryName) return categoryName;
    if (categoryId === 'all') return 'All categories';

    return categories.find((cat) => cat.id === categoryId)?.name || 'Recipes';
  }, [categoryId, categoryName, categories]);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const data = await catalogApi.getRecipes({
          category: categoryId === 'all' ? undefined : categoryId,
          ingredient: ingredient?.value,
          area: area?.value,
          page,
          limit: 12,
        });

        setRecipes(data.items);
        setTotalPages(data.totalPages || 1);
      } catch {
        toast.error('Failed to fetch recipes');
        setTotalPages(1);
      }
    };

    fetchRecipes();
  }, [categoryId, ingredient, area, page]);

  const handleToggleFavorite = async (id: string) => {
    if (!isLoggedIn) {
      toast.error('Please sign in to add recipes to favorites');
      return;
    }

    const targetRecipe = recipes.find((r) => r.id === id);
    if (!targetRecipe) return;

    const nextState = !targetRecipe.isFavorite;

    setRecipes((prev) =>
      prev.map((recipe) => (recipe.id === id ? { ...recipe, isFavorite: nextState } : recipe)),
    );

    try {
      if (nextState) {
        const res = await catalogApi.addToFavorites(id);

        setRecipes((prev) =>
          prev.map((recipe) =>
            recipe.id === res.recipeId ? { ...recipe, isFavorite: res.isFavorite } : recipe,
          ),
        );
      } else {
        await catalogApi.removeFromFavorites(id);
      }
    } catch {
      setRecipes((prev) =>
        prev.map((recipe) => (recipe.id === id ? { ...recipe, isFavorite: !nextState } : recipe)),
      );
      toast.error('Failed to update favorites');
    }
  };

  return (
    <section className={clsx('container', css.wrapper)}>

      <div className={css.sectionHeader}>
        <button type="button" className={css.backBtn} onClick={onBack}>
          <Icon name="icon-arrow-up-right" width={16} height={16} />
          <span>BACK</span>
        </button>
        <SectionTitle>{resolvedCategoryName}</SectionTitle>
      <SubTitle>
        {"Go on a taste journey, where every sip is a sophisticated creative chord, and every dessert is an expression of the most refined gastronomic desires."} </SubTitle>
      </div>
      <div className={css.layout}>
        <aside className={css.filters}>
          <CustomSelect
            placeholder="Ingredients"
            options={ingredientOptions}
            value={ingredient}
            onChange={(opt) => {
              setIngredient(opt);
              setPage(1);
            }}
          />

          <CustomSelect
            placeholder="Area"
            options={areaOptions}
            value={area}
            onChange={(opt) => {
              setArea(opt);
              setPage(1);
            }}
          />
        </aside>

        <div className={css.content}>
          {recipes?.length > 0 ? (
            <>
              <ul className={css.grid}>
                {recipes.map((recipe) => (
                  <li key={recipe.id}>
                    <RecipeCard
                      recipe={recipe}
                      isFavorite={recipe.isFavorite}
                      onToggleFavorite={(id) => handleToggleFavorite(id)}
                      onAuthorClick={(id) => navigate(`/user/${id}`)}
                    />
                  </li>
                ))}
              </ul>

              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          ) : (
            <p className={css.empty}>No recipes found for selected filters.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Recipes;
