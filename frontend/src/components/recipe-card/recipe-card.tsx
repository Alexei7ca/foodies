import { Link } from 'react-router-dom';
import { RecipeItem } from '../../types/api.types';
import { Icon } from '../icon/icon';
import css from './recipe-card.module.css';

interface RecipeCardProps {
  recipe: RecipeItem;
  isFavorite?: boolean;
  onToggleFavorite: (recipeId: string) => void;
  onAuthorClick: (authorId: string) => void;
}

const RecipeCard = ({
  recipe,
  isFavorite = false,
  onToggleFavorite,
  onAuthorClick,
}: RecipeCardProps) => {
  const { id, title, description, thumb, owner } = recipe;

  return (
    <article className={css.card}>
      <Link to={`/recipe/${id}`} className={css.imageWrapper}>
        {thumb && <img src={thumb} alt={title} className={css.image} loading="lazy" />}
      </Link>

      <div className={css.content}>
        <h3 className={css.title}>{title}</h3>
        <p className={css.description}>{description}</p>
      </div>

      <div className={css.footer}>
        <button type="button" className={css.authorBtn} onClick={() => onAuthorClick(owner.id)}>
          {owner.avatar ? (
            <img src={owner.avatar} alt={owner.name} className={css.avatar} />
          ) : (
            <span className={css.avatarPlaceholder}>{owner.name[0]?.toUpperCase()}</span>
          )}
          <span className={css.authorName}>{owner.name}</span>
        </button>

        <div className={css.actions}>
          <button
            type="button"
            className={css.actionBtn}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            onClick={() => onToggleFavorite(id)}
          >
            <Icon
              name="icon-heart"
              width={18}
              height={18}
              className={isFavorite ? css.favoriteIcon : undefined}
            />
          </button>

          <Link to={`/recipe/${id}`} className={css.actionBtn} aria-label={`Open ${title} recipe`}>
            <Icon name="icon-arrow-up-right" width={18} height={18} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default RecipeCard;
