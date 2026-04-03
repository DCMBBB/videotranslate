import { PREFERRED_MIME_TYPES } from '../utils/constants';

/**
 * Find the best supported MIME type for MediaRecorder
 */
export function getSupportedMimeType(): string {
  for (const type of PREFERRED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return ''; // Let the browser decide
}

/**
 * Concatenate multiple Blobs into one, preserving MIME type
 */
export function mergeBlobs(blobs: Blob[], mimeType: string): Blob {
  return new Blob(blobs, { type: mimeType });
}
