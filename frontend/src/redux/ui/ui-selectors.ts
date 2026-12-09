import { RootState } from '../store';

export const selectActiveAuthModal = (state: RootState) => state.ui.activeAuthModal;
export const selectIsAuthModalOpen = (state: RootState) => state.ui.activeAuthModal !== null;
