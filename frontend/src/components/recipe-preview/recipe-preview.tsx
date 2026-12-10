import { Link } from 'react-router-dom';
import type { RecipeItem } from '../../types/api.types';
import { Icon } from '../icon/icon';
import css from './recipe-preview.module.css';

interface RecipePreviewProps {
  recipe: RecipeItem;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function RecipePreview({ recipe, onDelete, isDeleting }: RecipePreviewProps) {
  return (
    <article className={css.card}>
      {recipe.thumb ? (
        <img className={css.image} src={recipe.thumb} alt={recipe.title} loading="lazy" />
      ) : (
        <div className={css.image} aria-hidden="true" />
      )}
      <div className={css.body}>
        <h3 className={css.title}>{recipe.title}</h3>
        <p className={css.description}>{recipe.description}</p>
      </div>
      <div className={css.actions}>
        <Link className={css.iconButton} to={`/recipe/${recipe.id}`} aria-label="Open recipe">
          <Icon name="icon-arrow-up-right" width={16} height={16} />
        </Link>
        {onDelete && (
          <button
            type="button"
            className={css.deleteButton}
            onClick={() => onDelete(recipe.id)}
            disabled={isDeleting}
            aria-label="Delete recipe"
          >
            <Icon name="icon-delete-default" className={css.deleteIcon} />
          </button>
        )}
      </div>
    </article>
  );
}
