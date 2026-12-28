"use client";

import { useEffect, useRef, useState } from "react";

/** Sección que aparece al entrar en pantalla. Los estilos `.reveal` / `.in` están en globals.css. */
export function Reveal({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={`${className} reveal${visible ? " in" : ""}`}>
      {children}
    </section>
  );
}
