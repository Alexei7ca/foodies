import clsx from 'clsx';
import css from './recipe-preparation.module.css';

interface RecipePreparationProps {
  instructions: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const RecipePreparation = ({
  instructions,
  isFavorite,
  onToggleFavorite,
}: RecipePreparationProps) => {
  const paragraphs = instructions.split(/\r?\n/).filter((text) => text.trim() !== '');

  return (
    <>
      <section className={css.section}>
        <h2 className={css.title}>Recipe Preparation</h2>

        <div className={css.text}>
          {paragraphs.map((text, index) => (
            <p key={index} className={css.paragraph}>
              {text}
            </p>
          ))}
        </div>
      </section>

      <button
        type="button"
        className={clsx(css.favoriteBtn, isFavorite && css.favoriteBtnActive)}
        onClick={onToggleFavorite}
      >
        {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      </button>
    </>
  );
};

export default RecipePreparation;
