import { RecipeIngredientItem } from '../../types/api.types';
import css from './recipe-ingredients.module.css';

interface RecipeIngredientsProps {
  ingredients: RecipeIngredientItem[];
}

const RecipeIngredients = ({ ingredients }: RecipeIngredientsProps) => {
  return (
    <section className={css.section}>
      <h2 className={css.title}>Ingredients</h2>

      <ul className={css.list}>
        {ingredients.map((item) => (
          <li key={item.ingredientId} className={css.item}>
            <div className={css.imageBox}>
              {item.img && <img src={item.img} alt={item.name} className={css.image} />}
            </div>
            <div className={css.text}>
              <p className={css.name}>{item.name}</p>
              <p className={css.measure}>{item.measure}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default RecipeIngredients;
