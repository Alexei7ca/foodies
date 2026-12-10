import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { authApi } from '../../services/auth.api';
import { usersApi } from '../../services/users.service';
import { AuthResponse, AuthUser, LoginPayload, RegisterPayload } from '../../types/api.types';
import { extractApiErrorMessage } from '../../utils/error-message';
import { tokenStorage } from '../../utils/token-storage';
import type { ProfileError } from '../profile/profile-operations';

export const registerUser = createAsyncThunk<
  AuthResponse,
  RegisterPayload,
  { rejectValue: string }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const response = await authApi.register(payload);
    tokenStorage.set(response.token);
    return response;
  } catch (error) {
    return rejectWithValue(extractApiErrorMessage(error, 'Registration failed'));
  }
});

export const loginUser = createAsyncThunk<AuthResponse, LoginPayload, { rejectValue: string }>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await authApi.login(payload);
      tokenStorage.set(response.token);
      return response;
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Sign in failed'));
    }
  },
);

export const logoutUser = createAsyncThunk<void, void>('auth/logout', async () => {
  try {
    await authApi.logout();
  } finally {
    // Always clear client session regardless of backend response (per Frontend TZ)
    tokenStorage.clear();
  }
});

export const fetchCurrentUser = createAsyncThunk<AuthUser, void, { rejectValue: ProfileError }>(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { id, name, email, avatar } = await usersApi.getCurrent();
      return { id, name, email, avatar };
    } catch (error) {
      return rejectWithValue({
        message: extractApiErrorMessage(error, 'Failed to load current user'),
        status: axios.isAxiosError(error) ? error.response?.status : undefined,
      });
    }
  },
);
