// Sesión y puntuaciones simuladas en localStorage. Solo se usa en el cliente.
// Todas las lecturas y escrituras van protegidas: si localStorage no está disponible
// o el JSON está corrupto, se trata como "sin usuario" y "lista vacía".

export type User = { name: string };
export type SavedScore = { game: string; score: number; name: string; at: number };

export const USER_KEY = "av_user";
export const SCORES_KEY = "av_scores";

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

/** Suscripción para useSyncExternalStore: cambios propios y de otras pestañas. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === USER_KEY || e.key === SCORES_KEY || e.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Devuelve el texto crudo guardado (estable por valor, apto como snapshot). */
export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // localStorage no disponible: la sesión simplemente no persiste.
  }
  notify();
}

export function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (v && typeof v === "object" && typeof (v as User).name === "string") return { name: (v as User).name };
  } catch {}
  return null;
}

export function parseScores(raw: string | null): SavedScore[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? (v as SavedScore[]) : [];
  } catch {
    return [];
  }
}

/** Normaliza el nombre como la plantilla: mayúsculas, máx. 10, "PLAYER1" si va vacío. */
export function normalizeName(name: string): string {
  return (name.trim() || "PLAYER1").toUpperCase().slice(0, 10);
}

export function storeUser(user: User | null) {
  writeRaw(USER_KEY, user ? JSON.stringify(user) : null);
}

export function appendScore(entry: Omit<SavedScore, "at">) {
  const all = parseScores(readRaw(SCORES_KEY));
  all.push({ ...entry, at: Date.now() });
  writeRaw(SCORES_KEY, JSON.stringify(all));
}
