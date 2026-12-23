"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import {
  SCORES_KEY,
  USER_KEY,
  appendScore,
  normalizeName,
  parseScores,
  parseUser,
  readRaw,
  storeUser,
  subscribe,
  type SavedScore,
  type User,
} from "@/lib/session";

type Session = {
  user: User | null;
  scores: SavedScore[];
  login: (name: string) => void;
  logout: () => void;
  saveScore: (entry: Omit<SavedScore, "at">) => void;
};

const SessionContext = createContext<Session | null>(null);

// En servidor y durante la hidratación no hay localStorage: se renderiza "sin usuario".
// React vuelve a renderizar con el valor real justo después de hidratar.
const serverSnapshot = () => null;

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const rawUser = useSyncExternalStore(subscribe, () => readRaw(USER_KEY), serverSnapshot);
  const rawScores = useSyncExternalStore(subscribe, () => readRaw(SCORES_KEY), serverSnapshot);

  const user = useMemo(() => parseUser(rawUser), [rawUser]);
  const scores = useMemo(() => parseScores(rawScores), [rawScores]);

  const login = useCallback((name: string) => storeUser({ name: normalizeName(name) }), []);
  const logout = useCallback(() => storeUser(null), []);
  const saveScore = useCallback((entry: Omit<SavedScore, "at">) => appendScore(entry), []);

  const value = useMemo(
    () => ({ user, scores, login, logout, saveScore }),
    [user, scores, login, logout, saveScore],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de <SessionProvider>");
  return ctx;
}
