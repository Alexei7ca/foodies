import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { followApi } from '../services/follow.api';
import { profileRecipesApi } from '../services/profile-recipes.api';
import type { RecipeItem } from '../types/api.types';
import type { FollowListItem } from '../types/user.types';
import { extractApiErrorMessage } from '../utils/error-message';
import type { ProfileTab } from '../utils/profile-tabs';

interface ListData {
  recipes: RecipeItem[];
  users: FollowListItem[];
  totalPages: number;
}

const EMPTY: ListData = { recipes: [], users: [], totalPages: 0 };

interface UseProfileListParams {
  userId: string;
  tab: ProfileTab;
  page: number;
  isOwn: boolean;
  /** False until the signed-in user is known, so the own/other tab set is final. */
  enabled: boolean;
}

async function loadList({ userId, tab, page, isOwn }: UseProfileListParams): Promise<ListData> {
  const limit = tab.pageSize;
  switch (tab.id) {
    case 'recipes': {
      const data = isOwn
        ? await profileRecipesApi.getOwn(page, limit)
        : await profileRecipesApi.getByUser(userId, page, limit);
      return { recipes: data.items, users: [], totalPages: data.totalPages };
    }
    case 'favorites': {
      const data = await profileRecipesApi.getFavorites(page, limit);
      return { recipes: data.items, users: [], totalPages: data.totalPages };
    }
    case 'followers': {
      const data = await followApi.getFollowers(userId, page, limit);
      return { recipes: [], users: data.items, totalPages: data.totalPages };
    }
    case 'following': {
      const data = await followApi.getFollowing(page, limit);
      return { recipes: [], users: data.items, totalPages: data.totalPages };
    }
  }
}

export function useProfileList({ userId, tab, page, isOwn, enabled }: UseProfileListParams) {
  const [data, setData] = useState<ListData>(EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let ignore = false;
    setIsLoading(true);
    loadList({ userId, tab, page, isOwn, enabled })
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setData(EMPTY);
        toast.error(extractApiErrorMessage(error, 'Failed to load the list'));
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [userId, tab, page, isOwn, enabled, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  const updateUser = useCallback((id: string, patch: Partial<FollowListItem>) => {
    setData((current) => ({
      ...current,
      users: current.users.map((user) => (user.id === id ? { ...user, ...patch } : user)),
    }));
  }, []);

  return { ...data, isLoading, reload, updateUser };
}
