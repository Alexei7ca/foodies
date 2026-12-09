import { UploadApiOptions, v2 as cloudinary } from 'cloudinary';
import { Logger } from '../../application/ports/logger.interface';
import {
  StorageService,
  UploadMediaInput,
  UploadMediaResult,
} from '../../application/ports/storage-service.interface';
import { AppError } from '../../domain/errors/app-error';

export interface CloudinaryStorageConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

interface CloudinaryCredentials {
  cloud_name: string;
  api_key: string;
  api_secret: string;
}

const STORAGE_UNAVAILABLE_STATUS = 503;
const STORAGE_UNAVAILABLE_CODE = 'STORAGE_UNAVAILABLE';
const STORAGE_UNAVAILABLE_MESSAGE = 'Image storage is not configured';
const UPLOAD_FAILED_STATUS = 502;
const UPLOAD_FAILED_CODE = 'STORAGE_UPLOAD_FAILED';
const UPLOAD_FAILED_MESSAGE = 'Image upload failed';
const ALLOWED_UPLOAD_FORMATS = ['jpg', 'png', 'webp'];
const SUCCESSFUL_DESTROY_RESULTS = ['ok', 'not found'];
const DELIVERY_PROTOCOL = 'https:';
const DELIVERY_HOST = 'res.cloudinary.com';
const IMAGE_RESOURCE_TYPE = 'image';
const UPLOAD_DELIVERY_TYPE = 'upload';
const VERSION_SEGMENT = /^v\d+$/;

export class CloudinaryStorageService implements StorageService {
  private readonly credentials: CloudinaryCredentials | null;

  constructor(
    config: CloudinaryStorageConfig,
    private readonly logger: Logger,
  ) {
    const isConfigured = Boolean(config.cloudName && config.apiKey && config.apiSecret);

    this.credentials = isConfigured
      ? { cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret }
      : null;
  }

  async uploadImage({ buffer, folder, fileName }: UploadMediaInput): Promise<UploadMediaResult> {
    const placement = fileName ? { public_id: `${folder}/${fileName}` } : { folder };
    const options: UploadApiOptions = {
      ...this.requireCredentials(),
      ...placement,
      overwrite: false,
      resource_type: 'image',
      allowed_formats: ALLOWED_UPLOAD_FORMATS,
    };

    return new Promise<UploadMediaResult>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
        if (error || !result) {
          this.logger.error('Cloudinary upload failed', error ?? 'Empty upload result');
          reject(new AppError(UPLOAD_FAILED_MESSAGE, UPLOAD_FAILED_STATUS, UPLOAD_FAILED_CODE));
          return;
        }

        resolve({ url: result.secure_url, publicId: result.public_id });
      });

      stream.end(buffer);
    });
  }

  async deleteImage(publicId: string): Promise<void> {
    const options = {
      ...this.requireCredentials(),
      resource_type: 'image' as const,
      invalidate: true,
    };

    const response: unknown = await cloudinary.uploader.destroy(publicId, options);
    const result =
      typeof response === 'object' && response !== null && 'result' in response
        ? response.result
        : undefined;

    if (typeof result !== 'string' || !SUCCESSFUL_DESTROY_RESULTS.includes(result)) {
      throw new Error(`Image deletion failed for "${publicId}"`);
    }
  }

  isManagedImageUrl(url: string, publicId: string): boolean {
    if (!this.credentials || !URL.canParse(url)) {
      return false;
    }

    const { protocol, hostname, pathname } = new URL(url);

    if (protocol !== DELIVERY_PROTOCOL || hostname !== DELIVERY_HOST) {
      return false;
    }

    const [cloudName, resourceType, deliveryType, ...assetSegments] = pathname.slice(1).split('/');
    const isOwnUploadPath =
      cloudName === this.credentials.cloud_name &&
      resourceType === IMAGE_RESOURCE_TYPE &&
      deliveryType === UPLOAD_DELIVERY_TYPE;

    if (!isOwnUploadPath) {
      return false;
    }

    const unversioned = VERSION_SEGMENT.test(assetSegments[0] ?? '')
      ? assetSegments.slice(1)
      : assetSegments;
    const assetPath = unversioned.join('/');

    return ALLOWED_UPLOAD_FORMATS.some((format) => assetPath === `${publicId}.${format}`);
  }

  private requireCredentials(): CloudinaryCredentials {
    if (!this.credentials) {
      throw new AppError(
        STORAGE_UNAVAILABLE_MESSAGE,
        STORAGE_UNAVAILABLE_STATUS,
        STORAGE_UNAVAILABLE_CODE,
      );
    }

    return this.credentials;
  }
}
