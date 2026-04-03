import { Button } from './ui/Button';
import { generateSrt, generateTxt, downloadFile } from '../services/srtGenerator';
import type { TranscriptSegment } from '../types';

interface ExportActionsProps {
  segments: TranscriptSegment[];
}

export function ExportActions({ segments }: ExportActionsProps) {
  const hasContent = segments.some((s) => s.text.trim());

  const handleDownloadTxt = () => {
    const content = generateTxt(segments);
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    downloadFile(content, `transcript-${ts}.txt`, 'text/plain;charset=utf-8');
  };

  const handleDownloadSrt = () => {
    const content = generateSrt(segments);
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    downloadFile(content, `transcript-${ts}.srt`, 'text/plain;charset=utf-8');
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-gray-400 font-medium mr-1">导出：</span>
      <Button
        variant="secondary"
        size="sm"
        disabled={!hasContent}
        onClick={handleDownloadTxt}
        icon={
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        }
      >
        TXT
      </Button>
      <Button
        variant="secondary"
        size="sm"
        disabled={!hasContent}
        onClick={handleDownloadSrt}
        icon={
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        }
      >
        SRT
      </Button>
    </div>
  );
}
