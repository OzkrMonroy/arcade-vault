import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Señal perdida · Arcade Vault",
};

export default function NotFound() {
  return (
    <div className="fade-in mx-auto w-full max-w-xl px-4 py-16 sm:py-24">
      <div className="crt">
        <div className="crt-screen">
          <div className="crt-content flex-col gap-5 px-6">
            <div className="flicker neon-magenta text-5xl sm:text-6xl">404</div>
            <h1 className="neon-cyan text-sm leading-relaxed sm:text-base">SEÑAL PERDIDA</h1>
            <p className="font-mono text-xs tracking-[0.12em] text-ink-dim">
              Esta pantalla no existe en el vault.
            </p>
          </div>
        </div>
        <div className="crt-bottom">
          <span className="led before:bg-magenta! before:shadow-[0_0_6px_var(--magenta)]!">SIN SEÑAL</span>
          <span>CRT-83 · 60 HZ</span>
          <span>ERR 404</span>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/" className="btn lg">VOLVER AL VAULT</Link>
      </div>
    </div>
  );
}
