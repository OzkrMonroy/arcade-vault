"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSession } from "@/components/session-provider";
import { GAMES } from "@/lib/games";
import { idSeed, seededScores, type ScoreRow } from "@/lib/scores";

const TOP = ["top1", "top2", "top3"];
const fmt = (n: number) => n.toLocaleString("es-ES");

function formatDate(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function PodiumSlot({ row, place }: { row: ScoreRow; place: "gold" | "silver" | "bronze" }) {
  const gold = place === "gold";
  return (
    <div className={"podium-slot " + place}>
      {gold && <div className="pixel text-[9px] tracking-[0.18em] text-gold">CAMPEÓN</div>}
      <div className={"rank-num" + (gold ? " mt-1 text-4xl" : "")}>{String(row.rank).padStart(2, "0")}</div>
      <div className="name">{row.name}</div>
      <div className={"score" + (gold ? " text-xl" : "")}>{fmt(row.score)}</div>
      <div className="date">{row.date}</div>
    </div>
  );
}

export function HallOfFame() {
  const { user, scores } = useSession();
  const [tab, setTab] = useState(GAMES[0].id);
  const rows = useMemo(() => seededScores(idSeed(tab) * 23 + 7, 12), [tab]);
  const game = GAMES.find((g) => g.id === tab) ?? GAMES[0];

  // Mejor marca guardada por el usuario actual (por nombre) en el juego activo.
  const you = useMemo(() => {
    if (!user) return null;
    const mine = scores.filter((s) => s.game === tab && s.name === user.name);
    if (mine.length === 0) return null;
    const best = mine.reduce((a, b) => (b.score > a.score ? b : a));
    const rank = rows.filter((r) => r.score > best.score).length + 1;
    return { rank, score: best.score, date: formatDate(best.at) };
  }, [user, scores, tab, rows]);

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p className="pixel text-[10px]">LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA</p>
      </div>

      <div className="hall-tabs">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            className={"chip" + (tab === g.id ? " active" : "")}
            aria-pressed={tab === g.id}
            onClick={() => setTab(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        <PodiumSlot row={rows[1]} place="silver" />
        <PodiumSlot row={rows[0]} place="gold" />
        <PodiumSlot row={rows[2]} place="bronze" />
      </div>

      <div className="hall-table">
        <div className="th">
          <div>RANGO</div>
          <div>JUGADOR</div>
          <div>PUNTUACIÓN</div>
          <div>FECHA</div>
        </div>
        {rows.map((r, i) => (
          <div key={r.name + i} className={("tr " + (TOP[i] ?? "")).trim()} style={{ animationDelay: `${i * 50}ms` }}>
            <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
            <div className="pl">{r.name}</div>
            <div className="sc">{fmt(r.score)}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
        {user && you && (
          <>
            <div className="tr you-label">▸ TU MEJOR MARCA EN {game.title}</div>
            <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
              <div className="rk text-yellow">#{String(you.rank).padStart(2, "0")}</div>
              <div className="pl text-yellow">{user.name}</div>
              <div className="sc text-yellow [text-shadow:0_0_6px_rgba(245,255,0,0.5)]">{fmt(you.score)}</div>
              <div className="dt">{you.date}</div>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link href="/juegos" className="btn lg">VOLVER A LA BIBLIOTECA</Link>
      </div>
    </div>
  );
}
