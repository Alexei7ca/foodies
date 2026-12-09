import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { loginUser, logoutUser, registerUser } from '../auth/auth-operations';

export type AuthModalKind = 'signIn' | 'signUp' | 'logOut';

export interface UiState {
  activeAuthModal: AuthModalKind | null;
}

const initialState: UiState = { activeAuthModal: null };

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openAuthModal(state, action: PayloadAction<AuthModalKind>) {
      state.activeAuthModal = action.payload;
    },
    closeAuthModal(state) {
      state.activeAuthModal = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state) => {
        state.activeAuthModal = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.activeAuthModal = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.activeAuthModal = null;
      });
  },
});

export const { openAuthModal, closeAuthModal } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
