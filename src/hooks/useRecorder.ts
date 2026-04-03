import { useRef, useCallback, useEffect } from 'react';
import type { AudioChunk } from '../types';
import { CHUNK_INTERVAL_MS } from '../utils/constants';
import { getSupportedMimeType } from '../services/audioProcessor';
import { isMicPermissionError } from '../utils/errorHandler';
import { AppError } from '../utils/errorHandler';

export interface RecorderControls {
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

interface UseRecorderOptions {
  onChunk: (chunk: AudioChunk) => void;
  onStop: () => void;
  onError: (err: AppError | Error) => void;
}

export function useRecorder({ onChunk, onStop, onError }: UseRecorderOptions): RecorderControls {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingStartRef = useRef<number>(0);
  const chunkStartRef = useRef<number>(0);

  // Keep callback refs always pointing to the latest versions
  // so event handlers on the MediaRecorder never capture stale closures
  const onChunkRef = useRef(onChunk);
  const onStopRef = useRef(onStop);
  const onErrorRef = useRef(onError);
  useEffect(() => { onChunkRef.current = onChunk; }, [onChunk]);
  useEffect(() => { onStopRef.current = onStop; }, [onStop]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;

      recordingStartRef.current = Date.now();
      chunkStartRef.current = recordingStartRef.current;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          const chunkEnd = Date.now();
          const chunk: AudioChunk = {
            blob: event.data,
            startTime: chunkStartRef.current - recordingStartRef.current,
            endTime: chunkEnd - recordingStartRef.current,
          };
          chunkStartRef.current = chunkEnd;
          onChunkRef.current(chunk); // always latest
        }
      };

      recorder.onstop = () => {
        // Stop all tracks to release the mic indicator
        streamRef.current?.getTracks().forEach((t: MediaStreamTrack) => t.stop());
        streamRef.current = null;
        onStopRef.current(); // always latest
      };

      recorder.onerror = () => {
        onErrorRef.current(new AppError('录音发生错误，请重试', 'RECORDER_ERROR', false));
      };

      recorder.start(CHUNK_INTERVAL_MS);
    } catch (err) {
      if (isMicPermissionError(err)) {
        onErrorRef.current(
          new AppError(
            '麦克风权限被拒绝，请在浏览器设置中允许麦克风访问，然后刷新页面',
            'MIC_PERMISSION_DENIED',
            false,
          ),
        );
      } else {
        onErrorRef.current(new AppError('无法访问麦克风，请检查设备', 'MIC_UNAVAILABLE', false));
      }
    }
  }, []); // no deps needed — always reads from refs

  const pause = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
    }
  }, []);

  const resume = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'paused') {
      chunkStartRef.current = Date.now();
      mediaRecorderRef.current.resume();
    }
  }, []);

  const stop = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }, []);

  return { start, pause, resume, stop };
}
