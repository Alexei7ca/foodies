import { useParams } from 'react-router-dom';
import clsx from 'clsx';
import RecipeInfo from '../components/recipe-info';
import PopularRecipes from '../components/popular-recipes';
import css from './recipe-page.module.css';

export default function RecipePage() {
  const { id } = useParams();

  return (
    <section className={clsx('container', css.page)}>
      {id && <RecipeInfo id={id} />}
      <PopularRecipes />
    </section>
  );
}
