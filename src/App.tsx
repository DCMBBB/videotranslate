import { useCallback, useState } from 'react';
import { useAppState } from './context/AppStateContext';
import { useRecorder } from './hooks/useRecorder';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useToast } from './hooks/useToast';
import { RecorderPanel } from './components/RecorderPanel';
import { TranscriptView } from './components/TranscriptView';
import { ExportActions } from './components/ExportActions';
import { StatusIndicator } from './components/StatusIndicator';
import { SettingsModal } from './components/SettingsModal';
import { Toast } from './components/ui/Toast';
import type { AudioChunk, ApiConfig } from './types';
import { AppError } from './utils/errorHandler';

function AppInner() {
  const { state, dispatch } = useAppState();
  const { showToast } = useToast();
  const [isApiProcessing, setIsApiProcessing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // ── Callbacks for speech recognition ──────────────────────────────────────

  const handleSegment = useCallback(
    (text: string, startTime: number, endTime: number) => {
      dispatch({ type: 'ADD_SEGMENT', payload: { text, startTime, endTime } });
    },
    [dispatch],
  );

  const handlePending = useCallback(
    (text: string) => {
      dispatch({ type: 'SET_PENDING_TEXT', payload: text });
    },
    [dispatch],
  );

  const handleApiError = useCallback(
    (err: AppError | Error) => {
      const msg = err.message ?? '识别失败，请重试';
      showToast(msg, 'error', 6000);
    },
    [showToast],
  );

  const { enqueueChunk, abort } = useSpeechRecognition({
    config: state.apiConfig,
    onSegment: handleSegment,
    onPending: handlePending,
    onError: handleApiError,
    onProcessingChange: setIsApiProcessing,
  });

  // ── Callbacks for recorder ────────────────────────────────────────────────

  const handleChunk = useCallback(
    (chunk: AudioChunk) => {
      enqueueChunk(chunk);
    },
    [enqueueChunk],
  );

  const handleRecordStop = useCallback(() => {
    dispatch({ type: 'SET_STATUS', payload: 'completed' });
    dispatch({ type: 'SET_PENDING_TEXT', payload: '' });
  }, [dispatch]);

  const handleRecordError = useCallback(
    (err: AppError | Error) => {
      dispatch({ type: 'SET_STATUS', payload: 'error' });
      showToast(err.message, 'error', 8000);
    },
    [dispatch, showToast],
  );

  const {
    start: startRecording,
    pause: pauseRecording,
    resume: resumeRecording,
    stop: stopRecording,
  } = useRecorder({
    onChunk: handleChunk,
    onStop: handleRecordStop,
    onError: handleRecordError,
  });

  // ── Control handlers ───────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    if (!state.apiConfig.apiKey) {
      showToast('请先在设置中填写 API Key', 'warning', 5000, {
        label: '去设置',
        onClick: () => setShowSettings(true),
      });
      return;
    }
    dispatch({ type: 'RESET_TIMER' });
    dispatch({ type: 'SET_STATUS', payload: 'recording' });
    dispatch({ type: 'SET_RECORDING_START', payload: Date.now() });
    await startRecording();
  }, [state.apiConfig.apiKey, dispatch, startRecording, showToast]);

  const handlePause = useCallback(() => {
    pauseRecording();
    dispatch({ type: 'SET_STATUS', payload: 'paused' });
  }, [pauseRecording, dispatch]);

  const handleResume = useCallback(() => {
    resumeRecording();
    dispatch({ type: 'SET_STATUS', payload: 'recording' });
  }, [resumeRecording, dispatch]);

  const handleStop = useCallback(() => {
    stopRecording();
    abort();
  }, [stopRecording, abort]);

  const handleClear = useCallback(() => {
    abort();
    dispatch({ type: 'CLEAR_TRANSCRIPT' });
  }, [abort, dispatch]);

  const handleSaveSettings = useCallback(
    (config: ApiConfig) => {
      dispatch({ type: 'SET_API_CONFIG', payload: config });
      showToast('设置已保存', 'success');
    },
    [dispatch, showToast],
  );

  const handleSegmentEdit = useCallback(
    (id: string, text: string) => {
      dispatch({ type: 'UPDATE_SEGMENT_TEXT', payload: { id, text } });
    },
    [dispatch],
  );

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-white/60 bg-white/70 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V22h-2v2h6v-2h-2v-1.06A9 9 0 0021 12v-2h-2z" />
              </svg>
            </div>
            <span className="font-semibold text-gray-900 text-lg">实时语音转文字</span>
          </div>
          <StatusIndicator status={state.status} isApiProcessing={isApiProcessing} />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Recorder controls card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white p-8">
          <RecorderPanel
            status={state.status}
            elapsedSeconds={state.elapsedSeconds}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleStop}
            onClear={handleClear}
            onOpenSettings={() => setShowSettings(true)}
          />
        </div>

        {/* Transcript card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white p-6">
          <TranscriptView
            segments={state.segments}
            pendingText={state.pendingText}
            onSegmentEdit={handleSegmentEdit}
          />
        </div>

        {/* Export actions */}
        {state.segments.length > 0 && (
          <div className="flex justify-end">
            <ExportActions segments={state.segments} />
          </div>
        )}
      </main>

      {/* Settings modal */}
      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        config={state.apiConfig}
        onSave={handleSaveSettings}
      />

      {/* Toast container */}
      <Toast />
    </div>
  );
}

export default AppInner;
