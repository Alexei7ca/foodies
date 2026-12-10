import { beforeEach, describe, expect, it, Mocked } from 'vitest';
import { FollowUserUseCase } from '../../../src/application/use-cases/follow/follow-user.use-case';
import { GetFollowersUseCase } from '../../../src/application/use-cases/follow/get-followers.use-case';
import { GetFollowingUseCase } from '../../../src/application/use-cases/follow/get-following.use-case';
import { UnfollowUserUseCase } from '../../../src/application/use-cases/follow/unfollow-user.use-case';
import { BadRequestError, UserNotFoundError } from '../../../src/domain/errors/app-error';
import { FollowerRepository } from '../../../src/domain/repositories/follower-repository.interface';
import { UserRepository } from '../../../src/domain/repositories/user-repository.interface';
import {
  buildFollowListItem,
  buildFollowPage,
  createFollowerRepositoryFake,
  FOLLOWER_ID,
  TARGET_ID,
} from '../support/follow-fakes';
import { createUserRepositoryFake } from '../support/recipe-fakes';

describe('follow use cases', () => {
  let users: Mocked<UserRepository>;
  let followers: Mocked<FollowerRepository>;

  beforeEach(() => {
    users = createUserRepositoryFake();
    followers = createFollowerRepositoryFake();
  });

  describe('FollowUserUseCase', () => {
    it('rejects following yourself before touching the database', async () => {
      const useCase = new FollowUserUseCase(users, followers);

      await expect(useCase.execute(FOLLOWER_ID, FOLLOWER_ID)).rejects.toBeInstanceOf(
        BadRequestError,
      );
      expect(users.existsById).not.toHaveBeenCalled();
      expect(followers.follow).not.toHaveBeenCalled();
    });

    it('rejects an unknown target user', async () => {
      users.existsById.mockResolvedValue(false);

      await expect(
        new FollowUserUseCase(users, followers).execute(FOLLOWER_ID, TARGET_ID),
      ).rejects.toBeInstanceOf(UserNotFoundError);
      expect(followers.follow).not.toHaveBeenCalled();
    });

    it('reports whether the follow relationship was created', async () => {
      users.existsById.mockResolvedValue(true);
      followers.follow.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

      const useCase = new FollowUserUseCase(users, followers);
      const first = await useCase.execute(FOLLOWER_ID, TARGET_ID);
      const second = await useCase.execute(FOLLOWER_ID, TARGET_ID);

      expect(first).toEqual({ created: true, status: { userId: TARGET_ID, isFollowing: true } });
      expect(second).toEqual({ created: false, status: { userId: TARGET_ID, isFollowing: true } });
      expect(users.existsById).toHaveBeenCalledWith(TARGET_ID);
      expect(followers.follow).toHaveBeenCalledWith(FOLLOWER_ID, TARGET_ID);
    });
  });

  describe('UnfollowUserUseCase', () => {
    it('rejects unfollowing yourself', async () => {
      await expect(
        new UnfollowUserUseCase(users, followers).execute(FOLLOWER_ID, FOLLOWER_ID),
      ).rejects.toBeInstanceOf(BadRequestError);
      expect(followers.unfollow).not.toHaveBeenCalled();
    });

    it('rejects an unknown target user', async () => {
      users.existsById.mockResolvedValue(false);

      await expect(
        new UnfollowUserUseCase(users, followers).execute(FOLLOWER_ID, TARGET_ID),
      ).rejects.toBeInstanceOf(UserNotFoundError);
      expect(followers.unfollow).not.toHaveBeenCalled();
    });

    it('removes an existing follow relationship', async () => {
      users.existsById.mockResolvedValue(true);

      await new UnfollowUserUseCase(users, followers).execute(FOLLOWER_ID, TARGET_ID);

      expect(followers.unfollow).toHaveBeenCalledWith(FOLLOWER_ID, TARGET_ID);
    });
  });

  describe('GetFollowersUseCase', () => {
    it('rejects an unknown user', async () => {
      users.existsById.mockResolvedValue(false);

      await expect(
        new GetFollowersUseCase(users, followers).execute({
          userId: TARGET_ID,
          viewerId: FOLLOWER_ID,
          page: 1,
          limit: 12,
        }),
      ).rejects.toBeInstanceOf(UserNotFoundError);
      expect(followers.findFollowers).not.toHaveBeenCalled();
    });

    it('passes the viewer id through so isFollowing can be computed', async () => {
      users.existsById.mockResolvedValue(true);
      const page = buildFollowPage([buildFollowListItem({ isFollowing: true })]);
      followers.findFollowers.mockResolvedValue(page);
      const query = { userId: TARGET_ID, viewerId: FOLLOWER_ID, page: 1, limit: 12 };

      await expect(new GetFollowersUseCase(users, followers).execute(query)).resolves.toBe(page);
      expect(followers.findFollowers).toHaveBeenCalledWith(query);
    });
  });

  describe('GetFollowingUseCase', () => {
    it('rejects an unknown user', async () => {
      users.existsById.mockResolvedValue(false);

      await expect(
        new GetFollowingUseCase(users, followers).execute({
          userId: TARGET_ID,
          viewerId: TARGET_ID,
          page: 1,
          limit: 12,
        }),
      ).rejects.toBeInstanceOf(UserNotFoundError);
      expect(followers.findFollowing).not.toHaveBeenCalled();
    });

    it('returns the following page for the authenticated user', async () => {
      users.existsById.mockResolvedValue(true);
      const page = buildFollowPage([buildFollowListItem()]);
      followers.findFollowing.mockResolvedValue(page);
      const query = { userId: TARGET_ID, viewerId: TARGET_ID, page: 2, limit: 5 };

      await expect(new GetFollowingUseCase(users, followers).execute(query)).resolves.toBe(page);
      expect(followers.findFollowing).toHaveBeenCalledWith(query);
    });
  });
});
