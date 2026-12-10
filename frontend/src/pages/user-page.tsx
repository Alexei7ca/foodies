import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ListItems } from '../components/list-items';
import { ListPagination } from '../components/list-pagination';
import { Loader } from '../components/loader/loader';
import { TabsList } from '../components/tabs-list';
import { MainTitle, PathInfo, SubTitle } from '../components/ui';
import { UserInfo } from '../components/user-info';
import { useAppDispatch, useAppSelector } from '../hooks/redux-hooks';
import { useProfileList } from '../hooks/use-profile-list';
import { fetchCurrentUser } from '../redux/auth/auth-operations';
import { selectAuthToken, selectAuthUser } from '../redux/auth/auth-selectors';
import {
  fetchProfile,
  followUser,
  type ProfileError,
  unfollowUser,
  updateAvatar,
} from '../redux/profile/profile-operations';
import {
  selectAvatarUploading,
  selectFollowPending,
  selectProfile,
  selectProfileLoading,
} from '../redux/profile/profile-selectors';
import { adjustCounter, resetProfile } from '../redux/profile/profile-slice';
import { openAuthModal } from '../redux/ui/ui-slice';
import { profileRecipesApi } from '../services/profile-recipes.api';
import type { FollowListItem } from '../types/user.types';
import { extractApiErrorMessage } from '../utils/error-message';
import { getProfileTabs, resolveTab } from '../utils/profile-tabs';
import css from './user-page.module.css';

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const PROFILE_TOAST_ID = 'profile-error';

const SUBTITLE =
  'Reveal your culinary art, share your favorite recipe and create gastronomic masterpieces with us.';

export default function UserPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const authUser = useAppSelector(selectAuthUser);
  const token = useAppSelector(selectAuthToken);
  const profile = useAppSelector(selectProfile);
  const isProfileLoading = useAppSelector(selectProfileLoading);
  const isAvatarUploading = useAppSelector(selectAvatarUploading);
  const isFollowPending = useAppSelector(selectFollowPending);
  const [pendingId, setPendingId] = useState<string | null>(null);
  // A load error that does not redirect (5xx, network); shown with a retry button.
  const [loadError, setLoadError] = useState<{ id: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const authUserId = authUser?.id;
  const isValidId = OBJECT_ID.test(id);
  const isOwn = authUserId === id;
  const tabs = getProfileTabs(isOwn);
  const tab = resolveTab(searchParams.get('tab'), tabs);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const list = useProfileList({
    userId: id,
    tab,
    page,
    isOwn,
    // Wait for this user's profile, so an unknown id gives one error, not two.
    enabled: Boolean(authUserId) && profile?.id === id,
  });
  const { isLoading: isListLoading, hasError: hasListError, totalPages, reload, updateUser } = list;
  const itemCount = tab.kind === 'recipe' ? list.recipes.length : list.users.length;

  // After a reload the auth user is gone (only the token persists): load it first.
  useEffect(() => {
    if (authUser || !token) return;
    dispatch(fetchCurrentUser())
      .unwrap()
      .catch((error: ProfileError) => {
        toast.error(error.message, { id: PROFILE_TOAST_ID });
        navigate('/', { replace: true });
      });
  }, [authUser, token, dispatch, navigate]);

  // The backend only accepts 24-char hex ids: anything else is an unknown user.
  useEffect(() => {
    if (isValidId) return;
    toast.error('User not found', { id: PROFILE_TOAST_ID });
    navigate('/', { replace: true });
  }, [isValidId, navigate]);

  useEffect(() => {
    if (!authUserId || !isValidId) return;
    let ignore = false;
    dispatch(fetchProfile({ id, isOwn }))
      .unwrap()
      .catch((error: ProfileError) => {
        if (ignore) return;
        if (error.status === 400 || error.status === 404) {
          toast.error(error.message, { id: PROFILE_TOAST_ID });
          navigate('/', { replace: true });
        } else {
          setLoadError({ id, message: error.message });
        }
      });
    return () => {
      ignore = true;
      dispatch(resetProfile());
    };
  }, [authUserId, id, isValidId, isOwn, attempt, dispatch, navigate]);

  // Deleting the last item on a page, or a too-high ?page=, steps back. It runs only on a
  // list loaded for the current tab and page, so stale data never moves the URL.
  useEffect(() => {
    if (isListLoading || hasListError) return;
    if (totalPages > 0 && page > totalPages) {
      setSearchParams({ tab: tab.id, page: String(totalPages) }, { replace: true });
    } else if (itemCount === 0 && page > 1) {
      setSearchParams({ tab: tab.id, page: String(page - 1) }, { replace: true });
    }
  }, [isListLoading, hasListError, totalPages, page, itemCount, tab.id, setSearchParams]);

  const retryProfile = () => {
    setLoadError(null);
    setAttempt((value) => value + 1);
  };

  const changeTab = (tabId: string) => setSearchParams({ tab: tabId, page: '1' });
  const changePage = (nextPage: number) => setSearchParams({ tab: tab.id, page: String(nextPage) });

  const handleDelete = async (recipeId: string) => {
    const isFavorites = tab.id === 'favorites';
    setPendingId(recipeId);
    try {
      if (isFavorites) {
        await profileRecipesApi.removeFavorite(recipeId);
      } else {
        await profileRecipesApi.deleteRecipe(recipeId);
      }
      dispatch(adjustCounter({ field: isFavorites ? 'favorites' : 'recipes', delta: -1 }));
      reload();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to delete the recipe'));
    } finally {
      setPendingId(null);
    }
  };

  const getFollowState = (card: FollowListItem) => {
    if (card.id === authUserId) {
      // Only on another user's Followers tab: the own card unfollows the profile owner.
      return { isFollowing: Boolean(profile?.isFollowing), canToggle: !isOwn };
    }
    return { isFollowing: card.isFollowing, canToggle: true };
  };

  const handleToggleFollow = async (card: FollowListItem) => {
    if (!profile) return;
    const isOwnCard = card.id === authUserId;
    const targetId = isOwnCard ? profile.id : card.id;
    const { isFollowing } = getFollowState(card);
    setPendingId(card.id);
    const result = await dispatch(isFollowing ? unfollowUser(targetId) : followUser(targetId));
    setPendingId(null);
    if (followUser.rejected.match(result) || unfollowUser.rejected.match(result)) {
      toast.error(result.payload ?? 'Request failed');
      return;
    }
    if (isOwnCard || tab.id === 'following') {
      reload();
    } else {
      updateUser(card.id, { isFollowing: !isFollowing });
    }
  };

  const handleHeaderFollow = async () => {
    if (!profile) return;
    const action = profile.isFollowing ? unfollowUser(profile.id) : followUser(profile.id);
    const result = await dispatch(action);
    if (followUser.rejected.match(result) || unfollowUser.rejected.match(result)) {
      toast.error(result.payload ?? 'Request failed');
      return;
    }
    if (tab.id === 'followers') reload();
  };

  const handleAvatarSelect = (file: File) => {
    dispatch(updateAvatar(file))
      .unwrap()
      .catch((message: string) => toast.error(message));
  };

  if (loadError?.id === id && !profile) {
    return (
      <section className={`container ${css.page}`}>
        <div className={css.error} role="alert">
          <p>{loadError.message}</p>
          <button type="button" className={css.mainButton} onClick={retryProfile}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (!authUser || !profile || isProfileLoading) {
    return <Loader label="Loading profile..." className={`container ${css.pageLoader}`} />;
  }

  return (
    <section className={`container ${css.page}`}>
      <PathInfo title="profile" />
      <div className={css.heading}>
        <MainTitle>Profile</MainTitle>
        <SubTitle className={css.subtitle}>{SUBTITLE}</SubTitle>
      </div>

      <div className={css.layout}>
        <aside className={css.aside}>
          <UserInfo
            profile={profile}
            isOwn={isOwn}
            onAvatarSelect={isOwn ? handleAvatarSelect : undefined}
            isAvatarUploading={isAvatarUploading}
          />
          {isOwn ? (
            <button
              type="button"
              className={css.mainButton}
              onClick={() => dispatch(openAuthModal('logOut'))}
            >
              Log out
            </button>
          ) : (
            <button
              type="button"
              className={css.mainButton}
              onClick={handleHeaderFollow}
              disabled={isFollowPending}
            >
              {profile.isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </aside>

        <div className={css.content}>
          <TabsList tabs={tabs} activeId={tab.id} onChange={changeTab} />
          <div className={css.list}>
            {isListLoading ? (
              <Loader label="Loading list..." className={css.listLoader} />
            ) : tab.kind === 'recipe' ? (
              <ListItems
                variant="recipe"
                recipes={list.recipes}
                emptyText={tab.emptyText}
                onDelete={isOwn ? handleDelete : undefined}
                pendingId={pendingId}
              />
            ) : (
              <ListItems
                variant="user"
                users={list.users}
                emptyText={tab.emptyText}
                getFollowState={getFollowState}
                onToggleFollow={handleToggleFollow}
                pendingId={pendingId}
              />
            )}
          </div>
          {!isListLoading && (
            <ListPagination page={page} totalPages={totalPages} onChange={changePage} />
          )}
        </div>
      </div>
    </section>
  );
}
