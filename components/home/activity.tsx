import Link from "next/link";
import { RECENT_SCORES, TOP_TODAY } from "@/lib/activity";

export function Activity() {
  return (
    <div className="activity-grid">
      <div className="activity-card">
        <div className="ac-head">
          <h3 className="ac-title pixel">▸ ÚLTIMAS PUNTUACIONES</h3>
        </div>
        <div className="ticker">
          {RECENT_SCORES.map((r, i) => (
            <div key={r.player} className="tick-row" style={{ animationDelay: `${i * 60}ms` }}>
              <span className={"tk-p neon-" + r.color}>{r.player}</span>
              <span className="tk-mid">▸ {r.game}</span>
              <span className="tk-s">+{r.score.toLocaleString("es-ES")}</span>
              <span className="tk-t">{r.ago}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="activity-card">
        <div className="ac-head">
          <h3 className="ac-title pixel">▸ TOP JUGADORES · HOY</h3>
          <Link href="/salon" className="lb-link">VER SALÓN →</Link>
        </div>
        <div className="top-list">
          {TOP_TODAY.map((p) => (
            <div key={p.rank} className={"top-row" + (p.rank <= 3 ? ` top${p.rank}` : "")}>
              <span className="tp-rk">#{String(p.rank).padStart(2, "0")}</span>
              <span className="tp-p">{p.player}</span>
              <span className="tp-s">{p.score.toLocaleString("es-ES")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
