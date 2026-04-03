import type { AppStatus } from '../types';

interface StatusIndicatorProps {
  status: AppStatus;
  isApiProcessing: boolean;
}

const STATUS_CONFIG: Record<
  AppStatus | 'api_processing',
  { label: string; dotClass: string; badgeClass: string }
> = {
  idle: {
    label: '待机',
    dotClass: 'bg-gray-400',
    badgeClass: 'bg-gray-100 text-gray-600',
  },
  recording: {
    label: '录音中',
    dotClass: 'bg-red-500 animate-pulse',
    badgeClass: 'bg-red-50 text-red-700',
  },
  paused: {
    label: '已暂停',
    dotClass: 'bg-amber-400',
    badgeClass: 'bg-amber-50 text-amber-700',
  },
  processing: {
    label: '上传中',
    dotClass: 'bg-blue-400 animate-pulse',
    badgeClass: 'bg-blue-50 text-blue-700',
  },
  api_processing: {
    label: '识别中',
    dotClass: 'bg-violet-400 animate-pulse',
    badgeClass: 'bg-violet-50 text-violet-700',
  },
  completed: {
    label: '已完成',
    dotClass: 'bg-green-500',
    badgeClass: 'bg-green-50 text-green-700',
  },
  error: {
    label: '错误',
    dotClass: 'bg-red-600',
    badgeClass: 'bg-red-50 text-red-700',
  },
};

export function StatusIndicator({ status, isApiProcessing }: StatusIndicatorProps) {
  const key =
    status === 'recording' && isApiProcessing
      ? 'api_processing'
      : status === 'completed' && isApiProcessing
        ? 'api_processing'
        : status;

  const config = STATUS_CONFIG[key as keyof typeof STATUS_CONFIG];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${config.badgeClass}`}
    >
      <span className={`w-2 h-2 rounded-full ${config.dotClass}`} />
      {config.label}
    </span>
  );
}
