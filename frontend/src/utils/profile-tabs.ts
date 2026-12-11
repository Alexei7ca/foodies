export type ProfileTabId = 'recipes' | 'favorites' | 'followers' | 'following';

export interface ProfileTab {
  id: ProfileTabId;
  label: string;
  kind: 'recipe' | 'user';
  pageSize: number;
  emptyText: string;
}

const RECIPE_PAGE_SIZE = 9;
const USER_PAGE_SIZE = 5;

const OWN_TABS: ProfileTab[] = [
  {
    id: 'recipes',
    label: 'My recipes',
    kind: 'recipe',
    pageSize: RECIPE_PAGE_SIZE,
    emptyText:
      'Nothing has been added to your recipes list yet. Please browse our recipes and add your favorites for easy access in the future.',
  },
  {
    id: 'favorites',
    label: 'My favorites',
    kind: 'recipe',
    pageSize: RECIPE_PAGE_SIZE,
    emptyText:
      'Nothing has been added to your favorite recipes list yet. Please browse our recipes and add your favorites for easy access in the future.',
  },
  {
    id: 'followers',
    label: 'Followers',
    kind: 'user',
    pageSize: USER_PAGE_SIZE,
    emptyText:
      'There are currently no followers on your account. Please engage our visitors with interesting content and draw their attention to your profile.',
  },
  {
    id: 'following',
    label: 'Following',
    kind: 'user',
    pageSize: USER_PAGE_SIZE,
    emptyText:
      'Your account currently has no subscriptions to other users. Learn more about our users and select those whose content interests you.',
  },
];

const OTHER_TABS: ProfileTab[] = [
  {
    id: 'recipes',
    label: 'Recipes',
    kind: 'recipe',
    pageSize: RECIPE_PAGE_SIZE,
    emptyText: 'This user has no recipes yet.',
  },
  {
    id: 'followers',
    label: 'Followers',
    kind: 'user',
    pageSize: USER_PAGE_SIZE,
    emptyText: 'This user has no followers yet.',
  },
];

export function getProfileTabs(isOwn: boolean): ProfileTab[] {
  return isOwn ? OWN_TABS : OTHER_TABS;
}

export function resolveTab(value: string | null, tabs: ProfileTab[]): ProfileTab {
  return tabs.find((tab) => tab.id === value) ?? tabs[0];
}
