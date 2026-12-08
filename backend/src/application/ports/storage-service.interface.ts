export interface UploadMediaInput {
  buffer: Buffer;
  folder: string;
  fileName?: string;
}

export interface UploadMediaResult {
  url: string;
  publicId: string;
}

export interface StorageService {
  uploadImage(input: UploadMediaInput): Promise<UploadMediaResult>;
  deleteImage(publicId: string): Promise<void>;
  isManagedImageUrl(url: string, publicId: string): boolean;
}
