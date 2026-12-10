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

async function loadList({
  userId,
  tab,
  page,
  isOwn,
}: Omit<UseProfileListParams, 'enabled'>): Promise<ListData> {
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

interface LoadedList {
  /** Key of the request this data belongs to; null before the first load. */
  key: string | null;
  data: ListData;
  hasError: boolean;
}

const INITIAL: LoadedList = { key: null, data: EMPTY, hasError: false };

export function useProfileList({ userId, tab, page, isOwn, enabled }: UseProfileListParams) {
  const [loaded, setLoaded] = useState<LoadedList>(INITIAL);
  const [version, setVersion] = useState(0);
  const currentKey = `${userId}|${tab.id}|${page}|${isOwn}|${version}`;

  useEffect(() => {
    if (!enabled) return;
    let ignore = false;
    loadList({ userId, tab, page, isOwn })
      .then((data) => {
        if (!ignore) setLoaded({ key: currentKey, data, hasError: false });
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setLoaded({ key: currentKey, data: EMPTY, hasError: true });
        toast.error(extractApiErrorMessage(error, 'Failed to load the list'));
      });
    return () => {
      ignore = true;
    };
  }, [currentKey, userId, tab, page, isOwn, enabled]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  const updateUser = useCallback((id: string, patch: Partial<FollowListItem>) => {
    setLoaded((current) => ({
      ...current,
      data: {
        ...current.data,
        users: current.data.users.map((user) => (user.id === id ? { ...user, ...patch } : user)),
      },
    }));
  }, []);

  // Until the data matches the current request, report loading and hide the old list.
  const isCurrent = enabled && loaded.key === currentKey;
  const data = isCurrent ? loaded.data : EMPTY;

  return {
    ...data,
    isLoading: !isCurrent,
    hasError: isCurrent && loaded.hasError,
    reload,
    updateUser,
  };
}
