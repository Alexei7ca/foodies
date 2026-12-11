import { UserNotFoundError } from '../../../domain/errors/app-error';
import { UserRepository } from '../../../domain/repositories/user-repository.interface';
import { IdGenerator } from '../../ports/id-generator.interface';
import { Logger } from '../../ports/logger.interface';
import { StorageService } from '../../ports/storage-service.interface';

export class UpdateAvatarUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly storage: StorageService,
    private readonly ids: IdGenerator,
    private readonly logger: Logger,
  ) {}

  async execute(userId: string, image: Buffer): Promise<{ avatar: string }> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    const folder = `foodies/avatars/${userId}`;
    const upload = await this.storage.uploadImage({
      buffer: image,
      folder,
      fileName: this.ids.generate(),
    });

    try {
      await this.users.updateAvatar(userId, upload.url);
    } catch (error) {
      await this.discardImage(upload.publicId);

      throw error;
    }

    if (user.avatar && URL.canParse(user.avatar)) {
      const fileName = new URL(user.avatar).pathname
        .split('/')
        .pop()
        ?.replace(/\.[^.]+$/, '');

      const publicId = `${folder}/${fileName}`;

      if (fileName && this.storage.isManagedImageUrl(user.avatar, publicId)) {
        await this.discardImage(publicId);
      }
    }

    return { avatar: upload.url };
  }

  private async discardImage(publicId: string): Promise<void> {
    try {
      await this.storage.deleteImage(publicId);
    } catch (error) {
      this.logger.error(`Failed to delete avatar image ${publicId}`, error);
    }
  }
}
