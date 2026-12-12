import type { ReactNode } from 'react';
import { RecipeDetails } from '../../types/api.types';
import css from './recipe-main-info.module.css';

interface RecipeMainInfoProps {
  recipe: RecipeDetails;
  onAuthorClick: (authorId: string) => void;
  children?: ReactNode;
}

const RecipeMainInfo = ({ recipe, onAuthorClick, children }: RecipeMainInfoProps) => {
  const { title, thumb, categoryName, time, description, owner } = recipe;

  return (
    <div className={css.wrapper}>
      <div className={css.imageWrapper}>
        {thumb && <img src={thumb} alt={title} className={css.image} />}
      </div>

      <div className={css.content}>
        <div className={css.info}>
          <h1 className={css.title}>{title}</h1>

          <ul className={css.tags}>
            <li className={css.tag}>{categoryName}</li>
            {time !== null && <li className={css.tag}>{time} min</li>}
          </ul>

          <p className={css.description}>{description}</p>

          <button type="button" className={css.authorBtn} onClick={() => onAuthorClick(owner.id)}>
            {owner.avatar ? (
              <img src={owner.avatar} alt={owner.name} className={css.avatar} />
            ) : (
              <span className={css.avatarPlaceholder}>{owner.name[0]?.toUpperCase()}</span>
            )}
            <span className={css.authorText}>
              <span className={css.authorLabel}>Created by:</span>
              <span className={css.authorName}>{owner.name}</span>
            </span>
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

export default RecipeMainInfo;
