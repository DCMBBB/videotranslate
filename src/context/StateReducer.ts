import type { AppStatus, ApiConfig, TranscriptSegment, ToastMessage } from '../types';
import { DEFAULT_API_CONFIG } from '../utils/constants';
import { generateId } from '../utils/formatters';

// ─── State ────────────────────────────────────────────────────────────────────

export interface AppState {
  status: AppStatus;
  segments: TranscriptSegment[];
  /** Pending segment shown during API call */
  pendingText: string;
  apiConfig: ApiConfig;
  toasts: ToastMessage[];
  recordingStartTime: number | null;
  elapsedSeconds: number;
}

export const initialState: AppState = {
  status: 'idle',
  segments: [],
  pendingText: '',
  apiConfig: DEFAULT_API_CONFIG,
  toasts: [],
  recordingStartTime: null,
  elapsedSeconds: 0,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

export type Action =
  | { type: 'SET_STATUS'; payload: AppStatus }
  | { type: 'ADD_SEGMENT'; payload: Omit<TranscriptSegment, 'id' | 'isFinal'> }
  | { type: 'SET_PENDING_TEXT'; payload: string }
  | { type: 'FINALIZE_PENDING'; payload: { startTime: number; endTime: number } }
  | { type: 'CLEAR_TRANSCRIPT' }
  | { type: 'SET_API_CONFIG'; payload: Partial<ApiConfig> }
  | { type: 'ADD_TOAST'; payload: Omit<ToastMessage, 'id'> }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'SET_RECORDING_START'; payload: number | null }
  | { type: 'TICK_TIMER' }
  | { type: 'RESET_TIMER' }
  | { type: 'UPDATE_SEGMENT_TEXT'; payload: { id: string; text: string } };

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STATUS':
      return { ...state, status: action.payload };

    case 'ADD_SEGMENT':
      return {
        ...state,
        segments: [
          ...state.segments,
          { ...action.payload, id: generateId(), isFinal: true },
        ],
        pendingText: '',
      };

    case 'SET_PENDING_TEXT':
      return { ...state, pendingText: action.payload };

    case 'FINALIZE_PENDING': {
      if (!state.pendingText.trim()) return { ...state, pendingText: '' };
      return {
        ...state,
        segments: [
          ...state.segments,
          {
            id: generateId(),
            text: state.pendingText,
            startTime: action.payload.startTime,
            endTime: action.payload.endTime,
            isFinal: true,
          },
        ],
        pendingText: '',
      };
    }

    case 'CLEAR_TRANSCRIPT':
      return { ...state, segments: [], pendingText: '', status: 'idle', elapsedSeconds: 0, recordingStartTime: null };

    case 'SET_API_CONFIG':
      return { ...state, apiConfig: { ...state.apiConfig, ...action.payload } };

    case 'ADD_TOAST': {
      const toast: ToastMessage = { ...action.payload, id: generateId() };
      return { ...state, toasts: [...state.toasts, toast] };
    }

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };

    case 'SET_RECORDING_START':
      return { ...state, recordingStartTime: action.payload };

    case 'TICK_TIMER':
      return { ...state, elapsedSeconds: state.elapsedSeconds + 1 };

    case 'RESET_TIMER':
      return { ...state, elapsedSeconds: 0, recordingStartTime: null };

    case 'UPDATE_SEGMENT_TEXT':
      return {
        ...state,
        segments: state.segments.map((s) =>
          s.id === action.payload.id ? { ...s, text: action.payload.text } : s,
        ),
      };

    default:
      return state;
  }
}
