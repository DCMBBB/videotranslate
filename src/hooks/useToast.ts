import { useCallback } from 'react';
import type { ToastType } from '../types';
import { useAppState } from '../context/AppStateContext';

export function useToast() {
  const { dispatch } = useAppState();

  const showToast = useCallback(
    (
      message: string,
      type: ToastType = 'info',
      duration = 4000,
      action?: { label: string; onClick: () => void },
    ) => {
      dispatch({ type: 'ADD_TOAST', payload: { message, type, duration, action } });
    },
    [dispatch],
  );

  const removeToast = useCallback(
    (id: string) => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    },
    [dispatch],
  );

  return { showToast, removeToast };
}
