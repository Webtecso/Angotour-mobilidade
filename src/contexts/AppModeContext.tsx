import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppMode = 'turismo' | 'mobilidade';

const MODE_KEY = '@angotour/app_mode';

interface AppModeContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  /** true depois de ler o ultimo modo guardado no telemovel. */
  ready: boolean;
}

const AppModeContext = createContext<AppModeContextValue | undefined>(undefined);

export function AppModeProvider({ children, initial = 'mobilidade' }: { children: React.ReactNode; initial?: AppMode }) {
  const [mode, setModeState] = useState<AppMode>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(MODE_KEY)
      .then((v) => {
        if (v === 'turismo' || v === 'mobilidade') setModeState(v);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setMode = (next: AppMode) => {
    setModeState(next);
    AsyncStorage.setItem(MODE_KEY, next).catch(() => {});
  };

  return <AppModeContext.Provider value={{ mode, setMode, ready }}>{children}</AppModeContext.Provider>;
}

export function useAppMode() {
  const ctx = useContext(AppModeContext);
  if (!ctx) throw new Error('useAppMode deve ser usado dentro de um <AppModeProvider>');
  return ctx;
}