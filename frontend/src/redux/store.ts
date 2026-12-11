import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authReducer } from './auth/auth-slice';
import { catalogReducer } from './catalog/catalog-slice';
import { uiReducer } from './ui/ui-slice.ts';
import { profileReducer } from './profile/profile-slice';

const rootReducer = combineReducers({
  auth: authReducer,
  catalog: catalogReducer,
  ui: uiReducer,
  profile: profileReducer,
  // Phase 1 slices (team backlog):
  // recipes: recipesReducer,
  // user: userReducer,
});

export const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
