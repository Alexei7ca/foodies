import type { RecipeItem } from '../../types/api.types';
import type { FollowListItem } from '../../types/user.types';
import { RecipePreview } from '../recipe-preview';
import { UserCard } from '../user-card';
import type { CSSProperties } from 'react';
import css from './list-items.module.css';

const STAGGER_MS = 60;

const itemDelay = (index: number): CSSProperties =>
  ({ '--delay': `${index * STAGGER_MS}ms` }) as CSSProperties;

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
    return <p className={`${css.empty} ${css.fadeIn}`}>{props.emptyText}</p>;
  }

  if (props.variant === 'recipe') {
    return (
      <ul className={css.recipes}>
        {props.recipes.map((recipe, index) => (
          <li key={recipe.id} className={css.item} style={itemDelay(index)}>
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
      {props.users.map((user, index) => {
        const { isFollowing, canToggle } = props.getFollowState(user);
        return (
          <li key={user.id} className={`${css.item} ${css.userItem}`} style={itemDelay(index)}>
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
