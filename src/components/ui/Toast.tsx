import { useEffect } from 'react';
import type { ToastMessage } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useAppState } from '../../context/AppStateContext';

const toastStyles: Record<ToastMessage['type'], string> = {
  info: 'bg-blue-600 text-white',
  success: 'bg-green-600 text-white',
  warning: 'bg-amber-500 text-white',
  error: 'bg-red-600 text-white',
};

const toastIcons: Record<ToastMessage['type'], string> = {
  info: 'ℹ️',
  success: '✓',
  warning: '⚠',
  error: '✕',
};

function ToastItem({ toast }: { toast: ToastMessage }) {
  const { removeToast } = useToast();

  useEffect(() => {
    const duration = toast.duration ?? 4000;
    const timer = setTimeout(() => removeToast(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, removeToast]);

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg max-w-sm w-full pointer-events-auto ${toastStyles[toast.type]}`}
      role="alert"
    >
      <span className="text-base leading-none mt-0.5">{toastIcons[toast.type]}</span>
      <p className="flex-1 text-sm leading-snug">{toast.message}</p>
      {toast.action && (
        <button
          onClick={toast.action.onClick}
          className="text-sm underline opacity-90 hover:opacity-100 whitespace-nowrap"
        >
          {toast.action.label}
        </button>
      )}
      <button
        onClick={() => removeToast(toast.id)}
        className="opacity-75 hover:opacity-100 text-lg leading-none"
        aria-label="关闭"
      >
        ×
      </button>
    </div>
  );
}

export function Toast() {
  const { state } = useAppState();

  if (state.toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {state.toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
