import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { catalogApi } from '../../services/catalog.api';
import { RecipeDetails } from '../../types/api.types';
import { useAppSelector } from '../../hooks/redux-hooks';
import { selectIsLoggedIn } from '../../redux/auth/auth-selectors';
import { Loader } from '../loader/loader';
import PathInfo from '../path-info';
import RecipeMainInfo from '../recipe-main-info';
import RecipeIngredients from '../recipe-ingredients';
import RecipePreparation from '../recipe-preparation';
import css from './recipe-info.module.css';

interface RecipeInfoProps {
  id: string;
}

const RecipeInfo = ({ id }: RecipeInfoProps) => {
  const navigate = useNavigate();
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  const [recipe, setRecipe] = useState<RecipeDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecipe = async () => {
      setIsLoading(true);
      try {
        const data = await catalogApi.getRecipeById(id);
        setRecipe(data);
      } catch {
        setRecipe(null);
        toast.error('Failed to load recipe');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const handleAuthorClick = (authorId: string) => {
    if (!isLoggedIn) {
      toast.error('Please sign in to view the author profile');
      return;
    }
    navigate(`/user/${authorId}`);
  };

  const handleToggleFavorite = async () => {
    if (!recipe) return;

    if (!isLoggedIn) {
      toast.error('Please sign in to add recipes to favorites');
      return;
    }

    const wasFavorite = recipe.isFavorite;
    setRecipe({ ...recipe, isFavorite: !wasFavorite });

    try {
      if (wasFavorite) {
        await catalogApi.removeFromFavorites(recipe.id);
      } else {
        await catalogApi.addToFavorites(recipe.id);
      }
    } catch {
      setRecipe({ ...recipe, isFavorite: wasFavorite });
      toast.error('Failed to update favorites');
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!recipe) {
    return <p className={css.notFound}>Recipe not found.</p>;
  }

  return (
    <>
      <PathInfo title={recipe.title} />
      <RecipeMainInfo recipe={recipe} onAuthorClick={handleAuthorClick}>
        <RecipeIngredients ingredients={recipe.ingredients} />
        <RecipePreparation
          instructions={recipe.instructions}
          isFavorite={recipe.isFavorite}
          onToggleFavorite={handleToggleFavorite}
        />
      </RecipeMainInfo>
    </>
  );
};

export default RecipeInfo;
