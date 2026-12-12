import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { catalogApi } from '../../services/catalog.api';
import { RecipeItem } from '../../types/api.types';
import { useAppSelector } from '../../hooks/redux-hooks';
import { selectIsLoggedIn } from '../../redux/auth/auth-selectors';
import RecipeCard from '../recipe-card';
import css from './popular-recipes.module.css';

const PopularRecipes = () => {
  const navigate = useNavigate();
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const data = await catalogApi.getPopularRecipes(4);
        setRecipes(data);
      } catch {
        toast.error('Failed to load popular recipes');
      }
    };

    fetchPopular();
  }, []);

  const handleAuthorClick = (authorId: string) => {
    if (!isLoggedIn) {
      toast.error('Please sign in to view the author profile');
      return;
    }
    navigate(`/user/${authorId}`);
  };

  const handleToggleFavorite = async (recipeId: string) => {
    if (!isLoggedIn) {
      toast.error('Please sign in to add recipes to favorites');
      return;
    }

    const recipe = recipes.find((item) => item.id === recipeId);
    if (!recipe) return;

    const wasFavorite = recipe.isFavorite;
    setRecipes((prev) =>
      prev.map((item) => (item.id === recipeId ? { ...item, isFavorite: !wasFavorite } : item)),
    );

    try {
      if (wasFavorite) {
        await catalogApi.removeFromFavorites(recipeId);
      } else {
        await catalogApi.addToFavorites(recipeId);
      }
    } catch {
      setRecipes((prev) =>
        prev.map((item) => (item.id === recipeId ? { ...item, isFavorite: wasFavorite } : item)),
      );
      toast.error('Failed to update favorites');
    }
  };

  if (recipes.length === 0) {
    return null;
  }

  return (
    <section className={css.section}>
      <h2 className={css.title}>Popular recipes</h2>

      <div className={css.list}>
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isFavorite={recipe.isFavorite}
            onToggleFavorite={handleToggleFavorite}
            onAuthorClick={handleAuthorClick}
          />
        ))}
      </div>
    </section>
  );
};

export default PopularRecipes;
