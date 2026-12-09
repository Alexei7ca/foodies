import { NextFunction, Request, RequestHandler, Response } from 'express';
import multer, { FileFilterCallback, MulterError } from 'multer';
import { AppError, BadRequestError } from '../../domain/errors/app-error';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_MULTIPART_FIELDS,
  MAX_MULTIPART_FIELD_SIZE_BYTES,
  MAX_MULTIPART_FILES,
  MAX_MULTIPART_PARTS,
} from '../constants/upload.constants';
import { detectImageType } from '../utils/detect-image-type';

const MISSING_IMAGE_MESSAGE = 'Image file is required';
const CONTENT_MISMATCH_MESSAGE = 'Image content does not match an allowed type';
const UNSUPPORTED_TYPE_MESSAGE = 'Image must be a JPEG, PNG or WebP file';
const MALFORMED_MULTIPART_MESSAGE = 'Invalid multipart request';

const LIMIT_MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: `Image must not exceed ${MAX_IMAGE_SIZE_BYTES / (1024 * 1024)} MB`,
  LIMIT_FIELD_COUNT: 'Too many form fields',
  LIMIT_PART_COUNT: 'Too many form parts',
  LIMIT_FIELD_KEY: 'Form field name is too long',
  LIMIT_FIELD_VALUE: 'Form field value is too long',
};

function filterImage(_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void {
  if (!ALLOWED_IMAGE_MIME_TYPES.some((allowed) => allowed === file.mimetype)) {
    cb(new BadRequestError(UNSUPPORTED_TYPE_MESSAGE));
    return;
  }

  cb(null, true);
}

function toUploadError(error: unknown, fieldName: string): unknown {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof MulterError) {
    const isFileCountError =
      error.code === 'LIMIT_UNEXPECTED_FILE' || error.code === 'LIMIT_FILE_COUNT';
    const message = isFileCountError
      ? `Exactly one image file is allowed in field "${fieldName}"`
      : (LIMIT_MESSAGES[error.code] ?? MALFORMED_MULTIPART_MESSAGE);

    return new BadRequestError(message);
  }

  if (error instanceof Error) {
    return new BadRequestError(MALFORMED_MULTIPART_MESSAGE);
  }

  return error;
}

export function createImageUploadMiddleware(fieldName: string): RequestHandler {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: MAX_IMAGE_SIZE_BYTES,
      files: MAX_MULTIPART_FILES,
      fields: MAX_MULTIPART_FIELDS,
      fieldSize: MAX_MULTIPART_FIELD_SIZE_BYTES,
      parts: MAX_MULTIPART_PARTS,
    },
    fileFilter: filterImage,
  }).single(fieldName);

  return (req: Request, res: Response, next: NextFunction): void => {
    upload(req, res, (error?: unknown) => {
      if (error) {
        next(toUploadError(error, fieldName));
        return;
      }

      if (!req.file) {
        next(new BadRequestError(MISSING_IMAGE_MESSAGE));
        return;
      }

      if (detectImageType(req.file.buffer) !== req.file.mimetype) {
        next(new BadRequestError(CONTENT_MISMATCH_MESSAGE));
        return;
      }

      next();
    });
  };
}
