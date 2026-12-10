import { usersMockApi } from './mocks/users.mock-api';
import { usersHttpApi, type UsersApi } from './users.api';

// TEMP: switch to usersHttpApi only once the backend ships /users/current, /users/:id and /users/avatars.
export const usersApi: UsersApi =
  import.meta.env.VITE_USE_USERS_MOCK === 'true' ? usersMockApi : usersHttpApi;
