// TEMP: in-memory stand-in for GET /users/current, GET /users/:id and PATCH /users/avatars
// (issue #9). To remove: delete this folder, export usersHttpApi from users.service.ts and
// remove VITE_USE_USERS_MOCK from .env.template.
import { AxiosError, AxiosHeaders } from 'axios';
import type { RecipesResponse } from '../../types/api.types';
import type { FollowListItem, Paginated, UserProfile } from '../../types/user.types';
import { tokenStorage } from '../../utils/token-storage';
import { apiClient } from '../api-client';
import type { UsersApi } from '../users.api';

const LIST_LIMIT = 100;
const avatarOverrides = new Map<string, string>();

function unauthorized(): AxiosError {
  return new AxiosError('Not authorized', 'ERR_BAD_REQUEST', undefined, undefined, {
    status: 401,
    statusText: 'Unauthorized',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { status: 'error', code: 'UNAUTHORIZED', message: 'Not authorized' },
  });
}

function readTokenPayload(): { sub: string; email: string } {
  const token = tokenStorage.get();
  const payload = token?.split('.')[1];
  if (!payload) throw unauthorized();
  return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
}

async function getTotal(url: string): Promise<number> {
  const { data } = await apiClient.get<{ total: number }>(url, { params: { page: 1, limit: 1 } });
  return data.total;
}

async function getFirstRecipes(url: string): Promise<RecipesResponse> {
  const { data } = await apiClient.get<RecipesResponse>(url, { params: { page: 1, limit: 1 } });
  return data;
}

async function getFollowList(url: string): Promise<FollowListItem[]> {
  const { data } = await apiClient.get<Paginated<FollowListItem>>(url, {
    params: { page: 1, limit: LIST_LIMIT },
  });
  return data.items;
}

function mockEmail(name: string): string {
  const local = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
  return `${local || 'user'}@foodies.mock`;
}

export const usersMockApi: UsersApi = {
  async getCurrent() {
    const { sub, email } = readTokenPayload();
    const [own, favorites, followers, following] = await Promise.all([
      getFirstRecipes('/recipes/own'),
      getTotal('/recipes/favorites'),
      getTotal(`/users/${sub}/followers`),
      getTotal('/users/following'),
    ]);
    const owner = own.items[0]?.owner;
    const profile: UserProfile = {
      id: sub,
      name: owner?.name ?? email.split('@')[0],
      email,
      avatar: avatarOverrides.get(sub) ?? owner?.avatar ?? null,
      counts: { recipes: own.total, favorites, followers, following },
    };
    return profile;
  },

  async getById(id) {
    const { sub } = readTokenPayload();
    // Real 404 for an unknown id comes from this request.
    const followers = await getTotal(`/users/${id}/followers`);
    const [recipes, myFollowing, myFollowers] = await Promise.all([
      getFirstRecipes(`/recipes/users/${id}`),
      getFollowList('/users/following'),
      getFollowList(`/users/${sub}/followers`),
    ]);
    const owner = recipes.items[0]?.owner;
    const known = [...myFollowing, ...myFollowers].find((user) => user.id === id);
    const name = owner?.name ?? known?.name ?? 'Foodies user';
    const profile: UserProfile = {
      id,
      name,
      email: mockEmail(name),
      avatar: owner?.avatar ?? known?.avatar ?? null,
      counts: { recipes: recipes.total, followers },
      isFollowing: myFollowing.some((user) => user.id === id),
    };
    return profile;
  },

  async updateAvatar(file) {
    const { sub } = readTokenPayload();
    const avatar = URL.createObjectURL(file);
    avatarOverrides.set(sub, avatar);
    return { avatar };
  },
};
