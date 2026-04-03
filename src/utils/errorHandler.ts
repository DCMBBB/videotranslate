export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly retryable: boolean = false,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function parseApiError(status: number, body: unknown): AppError {
  const msg =
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof (body as { error: { message?: string } }).error?.message === 'string'
      ? (body as { error: { message: string } }).error.message
      : `API request failed with status ${status}`;

  if (status === 401) return new AppError('API Key 无效或未授权', 'UNAUTHORIZED', false);
  if (status === 429) return new AppError('请求过于频繁，请稍后重试', 'RATE_LIMIT', true);
  if (status >= 500) return new AppError(msg, 'SERVER_ERROR', true);
  return new AppError(msg, 'CLIENT_ERROR', false);
}

export function isMicPermissionError(err: unknown): boolean {
  return (
    err instanceof DOMException &&
    (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
  );
}

export function isNetworkError(err: unknown): boolean {
  return err instanceof TypeError && err.message.toLowerCase().includes('fetch');
}
