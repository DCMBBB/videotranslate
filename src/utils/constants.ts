import type { ApiConfig } from '../types';

// ─── API Defaults (override via .env.local or SettingsModal) ─────────────────
export const DEFAULT_API_CONFIG: ApiConfig = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'https://api.openai.com/v1/audio/transcriptions',
  apiKey: import.meta.env.VITE_API_KEY ?? '',
  model: import.meta.env.VITE_MODEL ?? 'whisper-1',
};

// ─── Recording ────────────────────────────────────────────────────────────────
export const CHUNK_INTERVAL_MS = 1500; // how often MediaRecorder fires ondataavailable
export const MAX_RETRIES = 3;
export const RETRY_BASE_DELAY_MS = 1000;

// ─── SessionStorage key (API key stored only in session, not localStorage) ───
export const SESSION_KEY_API_CONFIG = 'vtt_api_config';

// ─── Supported MIME types (priority order) ────────────────────────────────────
export const PREFERRED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];
