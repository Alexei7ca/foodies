import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { catalogApi } from '../../services/catalog.api';
import { RecipeItem } from '../../types/api.types';
import SectionTitle from '../section-title';
import { Loader } from '../loader/loader';
import { Icon } from '../icon/icon';
import RecipeCard from '../recipe-card';
import Pagination from '../pagination';
import css from './recipes.module.css';
import SubTitle from '../sub-title';

interface RecipesProps {
  categoryId: string;
  categoryName?: string;
  onBack: () => void;
}

interface SelectOption {
  value: string;
  label: string;
}

const toOptions = (items: { id: string; name: string }[]): SelectOption[] =>
  items.map(({ id, name }) => ({ value: id, label: name }));

const Recipes = ({ categoryId, categoryName, onBack }: RecipesProps) => {
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [ingredient, setIngredient] = useState<SelectOption | null>(null);
  const [area, setArea] = useState<SelectOption | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [filterOptions, setFilterOptions] = useState<{
    ingredients: SelectOption[];
    areas: SelectOption[];
  }>({ ingredients: [], areas: [] });

  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([catalogApi.getIngredients(), catalogApi.getAreas()])
      .then(([ingredients, areas]) =>
        setFilterOptions({
          ingredients: toOptions(ingredients),
          areas: toOptions(areas),
        }),
      )
      .catch(() => toast.error('Failed to load filters'));
  }, []);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setIsLoading(true);

        const data = await catalogApi.getRecipes({
          category: categoryId,
          ingredient: ingredient?.value,
          area: area?.value,
          page,
          limit: 12,
        });

        setRecipes(data.recipes);
        setTotalPages(data.totalPages || 1);
      } catch {
        toast.error('Failed to fetch recipes, showing mock data');
        setTotalPages(1);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipes();
  }, [categoryId, ingredient, area, page]);

  return (
    <section className={clsx('container', css.wrapper)}>
      <button type="button" className={css.backBtn} onClick={onBack}>
        <Icon name="arrow-up-right" width={16} height={16} />
        <span>BACK</span>
      </button>

      <SectionTitle text={categoryName || 'Recipes'} />
      <SubTitle text="Go on a taste journey, where every sip is a sophisticated creative chord, and every dessert is an expression of the most refined gastronomic desires." />

      <div className={css.layout}>
        <aside className={css.filters}>
          <Select<SelectOption>
            className={css.selectWrapper}
            classNamePrefix="foodies-select"
            placeholder="Ingredients"
            options={filterOptions.ingredients}
            value={ingredient}
            onChange={(opt) => {
              setIngredient(opt);
              setPage(1);
            }}
            isClearable
          />

          <Select<SelectOption>
            className={css.selectWrapper}
            classNamePrefix="foodies-select"
            placeholder="Area"
            options={filterOptions.areas}
            value={area}
            onChange={(opt) => {
              setArea(opt);
              setPage(1);
            }}
            isClearable
          />
        </aside>

        <div className={css.content}>
          {isLoading ? (
            <Loader />
          ) : recipes.length > 0 ? (
            <>
              <ul className={css.grid}>
                {recipes.map((recipe) => (
                  <li key={recipe.id}>
                    <RecipeCard
                      recipe={recipe}
                      isFavorite={recipe.isFavorite}
                      onToggleFavorite={(id) => console.log('Toggle favorite:', id)}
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
