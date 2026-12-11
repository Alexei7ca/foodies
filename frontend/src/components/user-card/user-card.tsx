import { Link } from 'react-router-dom';
import type { FollowListItem } from '../../types/user.types';
import { DEFAULT_AVATAR } from '../../utils/default-avatar';
import { Icon } from '../icon/icon';
import css from './user-card.module.css';

interface UserCardProps {
  user: FollowListItem;
  isFollowing: boolean;
  onToggleFollow?: (user: FollowListItem) => void;
  isPending?: boolean;
}

export function UserCard({ user, isFollowing, onToggleFollow, isPending }: UserCardProps) {
  return (
    <article className={css.card}>
      <div className={css.info}>
        <img className={css.avatar} src={user.avatar ?? DEFAULT_AVATAR} alt={user.name} />
        <div className={css.details}>
          <h3 className={css.name}>{user.name}</h3>
          <p className={css.recipes}>Own recipes: {user.recipesCount}</p>
          {onToggleFollow && (
            <button
              type="button"
              className={css.follow}
              onClick={() => onToggleFollow(user)}
              disabled={isPending}
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
      </div>
      <ul className={css.thumbs}>
        {user.latestRecipes.slice(0, 4).map((recipe) => (
          <li key={recipe.id}>
            <Link to={`/recipe/${recipe.id}`}>
              {recipe.thumb ? (
                <img className={css.thumb} src={recipe.thumb} alt={recipe.title} loading="lazy" />
              ) : (
                <span className={css.thumb} aria-label={recipe.title} />
              )}
            </Link>
          </li>
        ))}
      </ul>
      <Link className={css.open} to={`/user/${user.id}`} aria-label={`Open ${user.name} profile`}>
        <Icon name="icon-arrow-up-right" width={16} height={16} />
      </Link>
    </article>
  );
}
