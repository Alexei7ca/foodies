import type { RecipeItem } from '../../types/api.types';
import type { FollowListItem } from '../../types/user.types';
import { RecipePreview } from '../recipe-preview';
import { UserCard } from '../user-card';
import css from './list-items.module.css';

type ListItemsProps =
  | {
      variant: 'recipe';
      recipes: RecipeItem[];
      emptyText: string;
      onDelete?: (id: string) => void;
      pendingId?: string | null;
    }
  | {
      variant: 'user';
      users: FollowListItem[];
      emptyText: string;
      getFollowState: (user: FollowListItem) => { isFollowing: boolean; canToggle: boolean };
      onToggleFollow: (user: FollowListItem) => void;
      pendingId?: string | null;
    };

export function ListItems(props: ListItemsProps) {
  const count = props.variant === 'recipe' ? props.recipes.length : props.users.length;

  if (count === 0) {
    return <p className={css.empty}>{props.emptyText}</p>;
  }

  if (props.variant === 'recipe') {
    return (
      <ul className={css.recipes}>
        {props.recipes.map((recipe) => (
          <li key={recipe.id}>
            <RecipePreview
              recipe={recipe}
              onDelete={props.onDelete}
              isDeleting={props.pendingId === recipe.id}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={css.users}>
      {props.users.map((user) => {
        const { isFollowing, canToggle } = props.getFollowState(user);
        return (
          <li key={user.id} className={css.userItem}>
            <UserCard
              user={user}
              isFollowing={isFollowing}
              onToggleFollow={canToggle ? props.onToggleFollow : undefined}
              isPending={props.pendingId === user.id}
            />
          </li>
        );
      })}
    </ul>
  );
}
