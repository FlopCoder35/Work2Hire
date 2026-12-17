import type { RequestHandler } from 'express';
import multer from 'multer';
import { appConfig } from '../config.js';
import { HttpError } from './errorHandler.js';

const PDF_MAGIC_HEADER = '%PDF-';

const allowedMimes = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/octet-stream',
]);

const storage = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: appConfig.maxFileBytes,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    const lowerName = file.originalname.toLowerCase();
    if (!lowerName.endsWith('.pdf')) {
      callback(
        new HttpError(
          400,
          'INVALID_EXTENSION',
          'Only .pdf resume files are accepted. Please upload a valid PDF document.'
        )
      );
      return;
    }

    if (file.mimetype && !allowedMimes.has(file.mimetype.toLowerCase())) {
      callback(
        new HttpError(
          400,
          'INVALID_MIME_TYPE',
          `Unsupported file type (${file.mimetype}). Please upload a valid PDF document.`
        )
      );
      return;
    }

    callback(null, true);
  },
});

export const uploadSingleResume: RequestHandler = storage.single('resume');

export function validatePdfBuffer(
  file: Express.Multer.File | undefined
): Express.Multer.File {
  if (!file) {
    throw new HttpError(
      400,
      'MISSING_FILE',
      'No resume file was uploaded. Please choose or drop a PDF file.'
    );
  }

  if (!file.buffer || file.buffer.length === 0) {
    throw new HttpError(
      400,
      'EMPTY_FILE',
      'The uploaded PDF file is empty (0 bytes).'
    );
  }

  const header = file.buffer.subarray(0, 5).toString('ascii');
  if (header !== PDF_MAGIC_HEADER) {
    throw new HttpError(
      400,
      'INVALID_PDF_SIGNATURE',
      'The uploaded file does not appear to be a genuine PDF document (missing %PDF- signature).'
    );
  }

  return file;
}
