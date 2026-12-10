import { createSlice } from '@reduxjs/toolkit';
import { AuthUser } from '../../types/api.types';
import { tokenStorage } from '../../utils/token-storage';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from './auth-operations';
import { updateAvatar } from '../profile/profile-operations';

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialToken = tokenStorage.get();

const initialState: AuthState = {
  user: null,
  token: initialToken,
  isLoggedIn: Boolean(initialToken),
  isLoading: false,
  error: null,
};

function clearSession(state: AuthState) {
  state.user = null;
  state.token = null;
  state.isLoggedIn = false;
  state.isLoading = false;
  state.error = null;
  tokenStorage.clear();
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    resetAuthState(state) {
      clearSession(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isLoggedIn = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Registration failed';
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isLoggedIn = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Sign in failed';
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isLoggedIn = false;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.isLoggedIn = false;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        // A late response after logout must not sign the user back in.
        if (state.token !== null) state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        // The stored token is expired or revoked: end the session.
        if (action.payload?.status === 401) clearSession(state);
      })
      .addCase(updateAvatar.fulfilled, (state, action) => {
        if (state.user) state.user.avatar = action.payload.avatar;
      });
  },
});

export const { clearAuthError, resetAuthState } = authSlice.actions;
export const authReducer = authSlice.reducer;
