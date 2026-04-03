import type { TranscriptSegment } from '../types';
import { msToSrtTime } from '../utils/formatters';

/**
 * Generate SRT file content from transcript segments
 */
export function generateSrt(segments: TranscriptSegment[]): string {
  return segments
    .filter((s) => s.text.trim())
    .map((seg, index) => {
      const start = msToSrtTime(seg.startTime);
      const end = msToSrtTime(seg.endTime);
      return `${index + 1}\n${start} --> ${end}\n${seg.text.trim()}\n`;
    })
    .join('\n');
}

/**
 * Generate plain-text transcript
 */
export function generateTxt(segments: TranscriptSegment[]): string {
  return segments
    .filter((s) => s.text.trim())
    .map((s) => s.text.trim())
    .join('\n');
}

/**
 * Trigger browser file download
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
