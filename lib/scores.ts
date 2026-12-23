// Tablas de puntuación simuladas y deterministas. Portado desde references/templates/data.jsx.

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  /** Fecha con formato "DD/MM/2026". */
  date: string;
};

export const PLAYERS: string[] = [
  "PX_KAI", "NEONFOX", "Z3R0COOL", "M00NRYU", "VAULT_07", "GLITCHA",
  "ATARI_KID", "CYBER_LU", "MAGENTA88", "SCANLINE", "BIT_LORD", "ARKADYA",
  "DROID_X", "RGB_QUEEN", "PIXEL_DAD", "RETROVIRA", "VECTORX", "JOY_STK",
];

/**
 * Semilla estable por juego: suma de los códigos de los caracteres del id.
 * Sustituye a `id.length` de la plantilla, que daba la misma tabla a ids de igual longitud (caida/rocas).
 */
export function idSeed(id: string): number {
  let sum = 0;
  for (const ch of id) sum += ch.codePointAt(0) ?? 0;
  return sum;
}

/**
 * Genera `count` filas ordenadas por puntuación a partir de una semilla.
 * El mismo `seed` produce siempre las mismas filas, así que es seguro en servidor y cliente.
 */
export function seededScores(seed: number, count = 12): ScoreRow[] {
  let s = seed;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const used = new Set<string>();
  const rows: ScoreRow[] = [];
  for (let i = 0; i < count; i++) {
    let name: string;
    do {
      name = PLAYERS[Math.floor(rand() * PLAYERS.length)];
    } while (used.has(name) && used.size < PLAYERS.length);
    used.add(name);
    const base = Math.floor(50000 + rand() * 250000);
    const score = base - i * Math.floor(2000 + rand() * 4000);
    const day = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
    const mon = String(1 + Math.floor(rand() * 12)).padStart(2, "0");
    rows.push({ rank: i + 1, name, score: Math.max(score, 1000), date: `${day}/${mon}/2026` });
  }
  return rows.sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }));
}
