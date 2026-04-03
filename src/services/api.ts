import type { ApiConfig, TranscribeResult } from '../types';
import { MAX_RETRIES, RETRY_BASE_DELAY_MS } from '../utils/constants';
import { parseApiError, isNetworkError } from '../utils/errorHandler';
import { AppError } from '../utils/errorHandler';

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Transcribe an audio blob using a Whisper-compatible REST API.
 * Implements exponential backoff retry on network / server errors.
 * API Key is never logged.
 */
export async function transcribeAudio(
  blob: Blob,
  config: ApiConfig,
  signal?: AbortSignal,
): Promise<TranscribeResult> {
  let attempt = 0;

  while (attempt <= MAX_RETRIES) {
    try {
      const form = new FormData();
      form.append('file', blob, 'audio.webm');
      form.append('model', config.model);
      form.append('response_format', 'verbose_json');
      form.append('language', 'zh'); // supports auto-detection too

      const response = await fetch(config.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          // Do NOT set Content-Type here — browser sets multipart boundary automatically
        },
        body: form,
        signal,
      });

      if (!response.ok) {
        let body: unknown;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        const err = parseApiError(response.status, body);
        if (!err.retryable || attempt >= MAX_RETRIES) throw err;
        await sleep(RETRY_BASE_DELAY_MS * Math.pow(2, attempt));
        attempt++;
        continue;
      }

      const data = await response.json() as TranscribeResult;
      return data;
    } catch (err) {
      if (err instanceof AppError) throw err;
      if (err instanceof DOMException && err.name === 'AbortError') throw err;

      if (isNetworkError(err) && attempt < MAX_RETRIES) {
        await sleep(RETRY_BASE_DELAY_MS * Math.pow(2, attempt));
        attempt++;
        continue;
      }

      throw new AppError(
        '网络连接失败，请检查网络后重试',
        'NETWORK_ERROR',
        true,
      );
    }
  }

  throw new AppError('已达最大重试次数', 'MAX_RETRIES_EXCEEDED', false);
}
