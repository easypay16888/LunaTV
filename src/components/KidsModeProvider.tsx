'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  disableKidsMode,
  enableKidsMode,
  fetchKidsModeStatus,
} from '@/lib/kids-mode/client';
import {
  readKidsModeFromDocumentCookie,
  writeKidsModeDocumentCookie,
} from '@/lib/kids-mode/cookie';
import { KidsFilterMode } from '@/lib/kids-mode/types';

interface KidsModeContextValue {
  enabled: boolean;
  pinSet: boolean;
  filterMode: KidsFilterMode;
  ready: boolean;
  refresh: () => Promise<void>;
  enable: () => Promise<void>;
  disable: (options: { pin?: string; confirm?: boolean }) => Promise<void>;
}

const KidsModeContext = createContext<KidsModeContextValue>({
  enabled: false,
  pinSet: false,
  filterMode: 'strict',
  ready: false,
  refresh: async () => undefined,
  enable: async () => undefined,
  disable: async () => undefined,
});

export function useKidsMode() {
  return useContext(KidsModeContext);
}

export function KidsModeProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [pinSet, setPinSet] = useState(false);
  const [filterMode, setFilterMode] = useState<KidsFilterMode>('strict');
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const status = await fetchKidsModeStatus();
      setEnabled(status.enabled);
      setPinSet(status.pinSet);
      setFilterMode(status.filterMode);
      writeKidsModeDocumentCookie(status.enabled);
    } catch {
      const cookieEnabled = readKidsModeFromDocumentCookie();
      setEnabled(cookieEnabled);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    setEnabled(readKidsModeFromDocumentCookie());
    refresh();
  }, [refresh]);

  const enable = useCallback(async () => {
    const status = await enableKidsMode();
    setEnabled(true);
    setPinSet(status.pinSet);
    writeKidsModeDocumentCookie(true);
  }, []);

  const disable = useCallback(
    async (options: { pin?: string; confirm?: boolean }) => {
      const status = await disableKidsMode(options);
      setEnabled(false);
      setPinSet(status.pinSet);
      writeKidsModeDocumentCookie(false);
    },
    []
  );

  const value = useMemo(
    () => ({
      enabled,
      pinSet,
      filterMode,
      ready,
      refresh,
      enable,
      disable,
    }),
    [enabled, pinSet, filterMode, ready, refresh, enable, disable]
  );

  return (
    <KidsModeContext.Provider value={value}>
      {children}
    </KidsModeContext.Provider>
  );
}
