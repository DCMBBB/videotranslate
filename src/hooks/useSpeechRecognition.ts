import { useCallback, useRef, useEffect } from 'react';
import type { AudioChunk, ApiConfig } from '../types';
import { transcribeAudio } from '../services/api';
import { AppError } from '../utils/errorHandler';

interface UseSpeechRecognitionOptions {
  config: ApiConfig;
  onSegment: (text: string, startTime: number, endTime: number) => void;
  onPending: (text: string) => void;
  onError: (err: AppError | Error) => void;
  onProcessingChange: (processing: boolean) => void;
}

export function useSpeechRecognition({
  config,
  onSegment,
  onPending,
  onError,
  onProcessingChange,
}: UseSpeechRecognitionOptions) {
  // Serial queue: process chunks one-by-one to preserve order
  const queueRef = useRef<AudioChunk[]>([]);
  const isProcessingRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Keep all external values in refs so processNext never captures stale closures
  const configRef = useRef(config);
  const onSegmentRef = useRef(onSegment);
  const onPendingRef = useRef(onPending);
  const onErrorRef = useRef(onError);
  const onProcessingChangeRef = useRef(onProcessingChange);
  useEffect(() => { configRef.current = config; }, [config]);
  useEffect(() => { onSegmentRef.current = onSegment; }, [onSegment]);
  useEffect(() => { onPendingRef.current = onPending; }, [onPending]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);
  useEffect(() => { onProcessingChangeRef.current = onProcessingChange; }, [onProcessingChange]);

  // Store processNext in a ref so the recursive call inside finally
  // always invokes the latest version (no stale closure)
  const processNextRef = useRef<() => void>(() => undefined);

  const processNext = useCallback(() => {
    processNextRef.current();
  }, []);

  useEffect(() => {
    processNextRef.current = async () => {
      if (isProcessingRef.current || queueRef.current.length === 0) return;

      isProcessingRef.current = true;
      onProcessingChangeRef.current(true);

      const chunk = queueRef.current.shift()!;
      abortControllerRef.current = new AbortController();

      try {
        onPendingRef.current('识别中…');
        const result = await transcribeAudio(
          chunk.blob,
          configRef.current,
          abortControllerRef.current.signal,
        );

        const text = result.text?.trim() ?? '';
        if (text) {
          onSegmentRef.current(text, chunk.startTime, chunk.endTime);
        }
        onPendingRef.current('');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          // Cancelled intentionally — clean up state
          onPendingRef.current('');
          isProcessingRef.current = false;
          onProcessingChangeRef.current(false);
          return;
        }
        onPendingRef.current('');
        onErrorRef.current(
          err instanceof AppError
            ? err
            : new AppError('识别失败，请重试', 'TRANSCRIBE_ERROR', true),
        );
      } finally {
        // Only reset and continue if not already reset by abort handler
        if (isProcessingRef.current) {
          isProcessingRef.current = false;
          onProcessingChangeRef.current(false);
          // Process next chunk in queue
          processNextRef.current();
        }
      }
    };
  }); // runs every render to always have a fresh closure

  const enqueueChunk = useCallback((chunk: AudioChunk) => {
    queueRef.current.push(chunk);
    processNext();
  }, [processNext]);

  const abort = useCallback(() => {
    abortControllerRef.current?.abort();
    queueRef.current = [];
    isProcessingRef.current = false;
    onProcessingChangeRef.current(false);
  }, []);

  return { enqueueChunk, abort };
}
