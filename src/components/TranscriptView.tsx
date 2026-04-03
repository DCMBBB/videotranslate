import React, { useEffect, useRef } from 'react';
import type { TranscriptSegment } from '../types';
import { useAppState } from '../context/AppStateContext';

interface TranscriptViewProps {
  segments: TranscriptSegment[];
  pendingText: string;
  onSegmentEdit: (id: string, text: string) => void;
}

export function TranscriptView({ segments, pendingText, onSegmentEdit }: TranscriptViewProps) {
  const { state } = useAppState();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);

  // Auto-scroll to bottom unless user scrolled up manually
  useEffect(() => {
    if (!userScrolledRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [segments, pendingText]);

  // Reset scroll-lock when transcript is cleared
  useEffect(() => {
    if (segments.length === 0 && !pendingText) {
      userScrolledRef.current = false;
    }
  }, [segments.length, pendingText]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    userScrolledRef.current = !isAtBottom;
  };

  const isEmpty = segments.length === 0 && !pendingText;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2 px-1">
        <span className="text-xs text-gray-400 font-medium">
          转写内容
          {segments.length > 0 && (
            <span className="ml-2 text-gray-300">({segments.length} 段)</span>
          )}
        </span>
        {state.status === 'recording' && (
          <span className="text-xs text-red-400 animate-pulse">● 实时转写中</span>
        )}
      </div>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto rounded-xl border border-gray-100 bg-gray-50 p-4 min-h-[200px] max-h-[400px]"
      >
        {isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-300 select-none">
            <svg className="w-12 h-12 mb-3 opacity-50" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V22h-2v2h6v-2h-2v-1.06A9 9 0 0021 12v-2h-2z" />
            </svg>
            <p className="text-sm">转写内容将显示在这里</p>
          </div>
        ) : (
          <div className="space-y-2">
            {segments.map((seg) => (
              <SegmentRow key={seg.id} segment={seg} onEdit={onSegmentEdit} />
            ))}
            {/* Pending / recognizing indicator */}
            {pendingText && (
              <div className="flex items-center gap-2 text-sm text-violet-500 italic">
                <span className="inline-flex gap-1">
                  <span className="animate-bounce delay-0">·</span>
                  <span className="animate-bounce delay-100">·</span>
                  <span className="animate-bounce delay-200">·</span>
                </span>
                {pendingText}
              </div>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function SegmentRow({
  segment,
  onEdit,
}: {
  segment: TranscriptSegment;
  onEdit: (id: string, text: string) => void;
}) {
  const handleBlur = (e: React.FocusEvent<HTMLParagraphElement>) => {
    const newText = e.currentTarget.textContent ?? '';
    if (newText !== segment.text) {
      onEdit(segment.id, newText);
    }
  };

  return (
    <p
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      className="text-gray-800 text-sm leading-relaxed rounded-lg px-2 py-1
        hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200
        transition-colors cursor-text"
    >
      {segment.text}
    </p>
  );
}
