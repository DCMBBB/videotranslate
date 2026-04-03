import { useCallback } from 'react';
import { Button } from './ui/Button';
import type { AppStatus } from '../types';
import { formatTimer } from '../utils/formatters';

interface RecorderPanelProps {
  status: AppStatus;
  elapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onClear: () => void;
  onOpenSettings: () => void;
}

export function RecorderPanel({
  status,
  elapsedSeconds,
  onStart,
  onPause,
  onResume,
  onStop,
  onClear,
  onOpenSettings,
}: RecorderPanelProps) {
  const isIdle = status === 'idle';
  const isRecording = status === 'recording';
  const isPaused = status === 'paused';
  const isActive = isRecording || isPaused;
  const isCompleted = status === 'completed';

  const handleMainAction = useCallback(() => {
    if (isIdle || isCompleted) return onStart();
    if (isRecording) return onPause();
    if (isPaused) return onResume();
  }, [isIdle, isCompleted, isRecording, isPaused, onStart, onPause, onResume]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Big record / pause button */}
      <div className="relative">
        {isRecording && (
          <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-50" />
        )}
        <button
          onClick={handleMainAction}
          disabled={status === 'processing' || status === 'error'}
          aria-label={isRecording ? '暂停' : isPaused ? '继续' : '开始录音'}
          className={[
            'relative w-20 h-20 rounded-full flex items-center justify-center',
            'shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white focus-visible:ring-red-300'
              : isPaused
                ? 'bg-amber-500 hover:bg-amber-600 text-white focus-visible:ring-amber-300'
                : 'bg-blue-600 hover:bg-blue-700 text-white focus-visible:ring-blue-300',
          ].join(' ')}
        >
          {isRecording ? (
            /* Pause icon */
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : isPaused ? (
            /* Play/resume icon */
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          ) : (
            /* Mic icon */
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V22h-2v2h6v-2h-2v-1.06A9 9 0 0021 12v-2h-2z" />
            </svg>
          )}
        </button>
      </div>

      {/* Timer */}
      {isActive && (
        <div className="font-mono text-3xl font-light text-gray-700 tabular-nums">
          {formatTimer(elapsedSeconds)}
        </div>
      )}

      {/* Secondary controls */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {isActive && (
          <Button variant="danger" onClick={onStop} size="md">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <rect x="4" y="4" width="16" height="16" rx="2" />
            </svg>
            停止
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={onClear}
          disabled={status === 'recording' || status === 'paused'}
          size="md"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
          </svg>
          清空
        </Button>
        <Button variant="ghost" onClick={onOpenSettings} size="md">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
          设置
        </Button>
      </div>

      {/* Hint text */}
      {isIdle && (
        <p className="text-sm text-gray-400 text-center">
          点击麦克风按钮开始录音，系统将实时转写为文字
        </p>
      )}
    </div>
  );
}
