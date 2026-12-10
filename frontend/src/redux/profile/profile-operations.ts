import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { followApi } from '../../services/follow.api';
import { usersApi } from '../../services/users.service';
import type { UserProfile } from '../../types/user.types';
import { extractApiErrorMessage } from '../../utils/error-message';

export interface ProfileError {
  message: string;
  status?: number;
}

export const fetchProfile = createAsyncThunk<
  UserProfile,
  { id: string; isOwn: boolean },
  { rejectValue: ProfileError }
>('profile/fetch', async ({ id, isOwn }, { rejectWithValue }) => {
  try {
    return isOwn ? await usersApi.getCurrent() : await usersApi.getById(id);
  } catch (error) {
    return rejectWithValue({
      message: extractApiErrorMessage(error, 'Failed to load profile'),
      status: axios.isAxiosError(error) ? error.response?.status : undefined,
    });
  }
});

export const updateAvatar = createAsyncThunk<{ avatar: string }, File, { rejectValue: string }>(
  'profile/updateAvatar',
  async (file, { rejectWithValue }) => {
    try {
      return await usersApi.updateAvatar(file);
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to update avatar'));
    }
  },
);

export const followUser = createAsyncThunk<string, string, { rejectValue: string }>(
  'profile/follow',
  async (id, { rejectWithValue }) => {
    try {
      await followApi.follow(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to follow user'));
    }
  },
);

export const unfollowUser = createAsyncThunk<string, string, { rejectValue: string }>(
  'profile/unfollow',
  async (id, { rejectWithValue }) => {
    try {
      await followApi.unfollow(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractApiErrorMessage(error, 'Failed to unfollow user'));
    }
  },
);
