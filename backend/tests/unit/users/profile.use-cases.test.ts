import { describe, expect, it, vi } from 'vitest';

import { GetCurrentUserUseCase } from '../../../src/application/use-cases/user/get-current-user.use-case';
import { GetUserProfileUseCase } from '../../../src/application/use-cases/user/get-user-profile.use-case';
import { UpdateAvatarUseCase } from '../../../src/application/use-cases/user/update-avatar.use-case';
import { UserEntity } from '../../../src/domain/entities/user.entity';
import { FakeStorageService } from '../../support/fake-storage.service';
import { PNG_IMAGE } from '../../support/image-fixtures';
import { createFollowerRepositoryFake } from '../support/follow-fakes';
import {
  createLoggerFake,
  createUserRepositoryFake,
  OWNER_ID,
  OTHER_USER_ID,
} from '../support/recipe-fakes';

const user: UserEntity = {
  id: OWNER_ID,
  name: 'Chef',
  email: 'chef@example.test',
  avatar: null,
  passwordHash: 'private-hash',
  token: 'private-token',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const stats = {
  recipesCount: 2,
  favoritesCount: 3,
  followersCount: 4,
  followingCount: 5,
};

function setup(): {
  users: ReturnType<typeof createUserRepositoryFake>;
  followers: ReturnType<typeof createFollowerRepositoryFake>;
  storage: FakeStorageService;
  logger: ReturnType<typeof createLoggerFake>;
  update: UpdateAvatarUseCase;
} {
  const users = createUserRepositoryFake();
  users.findById.mockResolvedValue(user);
  users.getProfileStats.mockResolvedValue(stats);

  const followers = createFollowerRepositoryFake();
  const storage = new FakeStorageService();
  const logger = createLoggerFake();
  const ids = { generate: vi.fn().mockReturnValue('new-avatar') };

  return {
    users,
    followers,
    storage,
    logger,
    update: new UpdateAvatarUseCase(users, storage, ids, logger),
  };
}

describe('user profiles', () => {
  it('returns all current user counts without credentials', async () => {
    const { users } = setup();
    const useCase = new GetCurrentUserUseCase(users);

    const profile = await useCase.execute(OWNER_ID);

    expect(profile).toEqual({
      id: OWNER_ID,
      name: user.name,
      email: user.email,
      avatar: null,
      ...stats,
    });
  });

  it.each([true, false])(
    'returns only profile counts with viewer-aware isFollowing=%s',
    async (isFollowing) => {
      const { users, followers } = setup();
      followers.isFollowing.mockResolvedValue(isFollowing);
      const useCase = new GetUserProfileUseCase(users, followers);

      const profile = await useCase.execute(OTHER_USER_ID, OWNER_ID);

      expect(profile).toEqual({
        id: OWNER_ID,
        name: user.name,
        email: user.email,
        avatar: null,
        recipesCount: 2,
        followersCount: 4,
        isFollowing,
      });
      expect(followers.isFollowing).toHaveBeenCalledWith(OTHER_USER_ID, OWNER_ID);
    },
  );

  it('rejects missing users for both profile endpoints', async () => {
    const { users, followers } = setup();
    users.findById.mockResolvedValue(null);

    await expect(new GetCurrentUserUseCase(users).execute(OWNER_ID)).rejects.toThrow(
      'User not found',
    );

    await expect(
      new GetUserProfileUseCase(users, followers).execute(OTHER_USER_ID, OWNER_ID),
    ).rejects.toThrow('User not found');

    expect(users.getProfileStats).not.toHaveBeenCalled();
  });
});

describe('avatar replacement', () => {
  it('saves a unique avatar and removes the previous managed image', async () => {
    const { users, storage, update } = setup();
    const previousId = `foodies/avatars/${OWNER_ID}/old-avatar`;
    users.findById.mockResolvedValue({ ...user, avatar: FakeStorageService.urlFor(previousId) });

    const result = await update.execute(OWNER_ID, PNG_IMAGE);

    expect(users.updateAvatar).toHaveBeenCalledWith(OWNER_ID, result.avatar);

    expect(storage.uploads[0]).toMatchObject({
      folder: `foodies/avatars/${OWNER_ID}`,
      fileName: 'new-avatar',
    });

    expect(storage.deletedPublicIds).toEqual([previousId]);
  });

  it('does not delete an external avatar', async () => {
    const { users, storage, update } = setup();
    users.findById.mockResolvedValue({ ...user, avatar: 'https://example.com/avatar.png' });

    await update.execute(OWNER_ID, PNG_IMAGE);

    expect(storage.deletedPublicIds).toEqual([]);
  });

  it('cleans up the new upload and preserves the old avatar when saving fails', async () => {
    const { users, storage, update } = setup();
    users.updateAvatar.mockRejectedValue(new Error('Database unavailable'));

    await expect(update.execute(OWNER_ID, PNG_IMAGE)).rejects.toThrow('Database unavailable');

    expect(storage.deletedPublicIds).toEqual([`foodies/avatars/${OWNER_ID}/new-avatar`]);
  });

  it('preserves the original error when cleanup also fails', async () => {
    const { users, storage, logger, update } = setup();
    users.updateAvatar.mockRejectedValue(new Error('Database unavailable'));
    storage.failDeletes = true;

    await expect(update.execute(OWNER_ID, PNG_IMAGE)).rejects.toThrow('Database unavailable');

    expect(logger.error).toHaveBeenCalled();
  });

  it('does not update the database after upload failure', async () => {
    const { users, storage, update } = setup();
    storage.failUploads = true;

    await expect(update.execute(OWNER_ID, PNG_IMAGE)).rejects.toThrow('Fake upload failure');

    expect(users.updateAvatar).not.toHaveBeenCalled();
  });

  it('does not upload for a missing user', async () => {
    const { users, storage, update } = setup();
    users.findById.mockResolvedValue(null);

    await expect(update.execute(OWNER_ID, PNG_IMAGE)).rejects.toThrow('User not found');

    expect(storage.uploads).toEqual([]);
  });
});
