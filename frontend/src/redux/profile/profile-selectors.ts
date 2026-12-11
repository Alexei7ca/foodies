import type { RootState } from '../store';

export const selectProfile = (state: RootState) => state.profile.user;
export const selectProfileLoading = (state: RootState) => state.profile.isLoading;
export const selectAvatarUploading = (state: RootState) => state.profile.isAvatarUploading;
export const selectFollowPending = (state: RootState) => state.profile.isFollowPending;
