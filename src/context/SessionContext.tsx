import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { WorkType } from '../types';

interface ActiveSession {
  type: WorkType;
  mission: string;
  duration: number;
  startTime: number;
}

interface SessionContextType {
  activeSession: ActiveSession | null;
  setActiveSession: (s: ActiveSession | null) => void;
}

const STORAGE_KEY = 'eoa_active_session';

const SessionContext = createContext<SessionContextType | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [activeSession, setActiveSessionState] = useState<ActiveSession | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as ActiveSession) : null;
    } catch {
      return null;
    }
  });

  function setActiveSession(s: ActiveSession | null) {
    setActiveSessionState(s);
    if (s) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  useEffect(() => {
    if (activeSession) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeSession));
    }
  }, [activeSession]);

  return (
    <SessionContext.Provider value={{ activeSession, setActiveSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
