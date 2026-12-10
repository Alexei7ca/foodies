import type { UserProfile } from '../types/user.types';
import { apiClient } from './api-client';

export interface UsersApi {
  getCurrent(): Promise<UserProfile>;
  getById(id: string): Promise<UserProfile>;
  updateAvatar(file: File): Promise<{ avatar: string }>;
}

export const usersHttpApi: UsersApi = {
  async getCurrent() {
    const { data } = await apiClient.get<UserProfile>('/users/current');
    return data;
  },

  async getById(id) {
    const { data } = await apiClient.get<UserProfile>(`/users/${id}`);
    return data;
  },

  async updateAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await apiClient.patch<{ avatar: string }>('/users/avatars', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};
