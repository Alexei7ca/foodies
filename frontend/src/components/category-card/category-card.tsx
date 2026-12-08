import { Icon } from '../icon/icon';
import css from './category-card.module.css';

interface CategoryCardProps {
  id: string;
  name: string;
  image?: string;
  onSelect: (categoryName: string) => void;
}

const CategoryCard = ({ id, name, image, onSelect }: CategoryCardProps) => {
  return (
    <article className={css.card} onClick={() => onSelect(id)}>
      {image && <img src={image} alt={name} className={css.image} loading="lazy" />}

      <div className={css.footer}>
        <span className={css.badge}>{name}</span>

        <button
          type="button"
          className={css.arrowCircle}
          aria-label={`Select ${name} category`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(id);
          }}
        >
          <Icon name="icon-arrow-up-right" width={18} height={18} />
        </button>
      </div>
    </article>
  );
};

export default CategoryCard;
