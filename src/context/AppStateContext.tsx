import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type Dispatch,
} from 'react';
import { reducer, initialState, type AppState, type Action } from './StateReducer';
import { SESSION_KEY_API_CONFIG } from '../utils/constants';
import type { ApiConfig } from '../types';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const AppStateContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    // Restore API config from sessionStorage on load
    try {
      const stored = sessionStorage.getItem(SESSION_KEY_API_CONFIG);
      if (stored) {
        const config: Partial<ApiConfig> = JSON.parse(stored);
        return { ...init, apiConfig: { ...init.apiConfig, ...config } };
      }
    } catch {
      // ignore parse errors
    }
    return init;
  });

  // Persist API config (without logging key) when it changes
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY_API_CONFIG, JSON.stringify(state.apiConfig));
    } catch {
      // ignore
    }
  }, [state.apiConfig]);

  // Recording timer tick
  useEffect(() => {
    if (state.status !== 'recording') return;
    const id = setInterval(() => dispatch({ type: 'TICK_TIMER' }), 1000);
    return () => clearInterval(id);
  }, [state.status]);

  return (
    <AppStateContext.Provider value={{ state, dispatch }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
