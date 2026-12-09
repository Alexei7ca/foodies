import {
  StorageService,
  UploadMediaInput,
  UploadMediaResult,
} from '../../src/application/ports/storage-service.interface';

export class FakeStorageService implements StorageService {
  readonly uploads: UploadMediaInput[] = [];
  readonly deletedPublicIds: string[] = [];
  failUploads = false;
  failDeletes = false;

  async uploadImage(input: UploadMediaInput): Promise<UploadMediaResult> {
    if (this.failUploads) {
      throw new Error('Fake upload failure');
    }

    this.uploads.push(input);
    const publicId = `${input.folder}/${input.fileName ?? `upload-${this.uploads.length}`}`;

    return { url: FakeStorageService.urlFor(publicId), publicId };
  }

  static urlFor(publicId: string): string {
    return `https://res.cloudinary.com/fake-cloud/image/upload/v1/${publicId}.png`;
  }

  async deleteImage(publicId: string): Promise<void> {
    if (this.failDeletes) {
      throw new Error('Fake delete failure');
    }

    this.deletedPublicIds.push(publicId);
  }

  isManagedImageUrl(url: string, publicId: string): boolean {
    return url === FakeStorageService.urlFor(publicId);
  }
}
