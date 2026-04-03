// ─── App State ────────────────────────────────────────────────────────────────

export type AppStatus =
  | 'idle'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'completed'
  | 'error';

// ─── Transcript ───────────────────────────────────────────────────────────────

export interface TranscriptSegment {
  id: string;
  text: string;
  startTime: number; // milliseconds from recording start
  endTime: number;
  isFinal: boolean;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface ApiConfig {
  apiUrl: string;
  apiKey: string;
  model: string;
}

export interface TranscribeResult {
  text: string;
  segments?: Array<{
    id: number;
    start: number;
    end: number;
    text: string;
  }>;
}

// ─── Audio Chunk ─────────────────────────────────────────────────────────────

export interface AudioChunk {
  blob: Blob;
  startTime: number;
  endTime: number;
}

// ─── Toast ────────────────────────────────────────────────────────────────────

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
