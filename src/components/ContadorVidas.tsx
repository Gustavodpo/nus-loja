"use client";

import { useEffect, useRef, useState } from "react";

const DURACAO = 1800;
const MAX_SOIS = 200;
const APAGADOS = 10;

/** Quantas vidas cada sol representa, para o campo nunca passar de MAX_SOIS. */
function vidasPorSol(total: number) {
  for (let base = 1; ; base *= 10) for (const m of [1, 2, 5]) if (total <= base * m * MAX_SOIS) return base * m;
}

/**
 * Contador de vidas impactadas: o número sobe e cada vida acende um sol.
 * O HTML já sai com o valor final (sem JavaScript, o número certo aparece).
 */
export function ContadorVidas({ total, maisDe, legenda = true }: { total: number; maisDe: boolean; legenda?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(total);
  const porSol = vidasPorSol(total);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const passo = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - t0) / DURACAO));
        setN(Math.round(total * (1 - (1 - k) ** 3)));
        if (k < 1) raf = requestAnimationFrame(passo);
      };
      raf = requestAnimationFrame(passo);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setN(total);
    };
  }, [total]);

  const acesos = Math.ceil(n / porSol);
  const sois = Math.ceil(total / porSol);
  const fmt = (v: number) => v.toLocaleString("pt-BR");

  return (
    <div className="vidas" ref={ref}>
      <p className="vidas-n">
        <span className="sr">{maisDe ? "Mais de " : ""}{fmt(total)} vidas impactadas</span>
        <b className="display" aria-hidden="true">{maisDe && <i>+</i>}{fmt(n)}</b>
        <span className="vidas-t" aria-hidden="true">vidas impactadas</span>
      </p>
      <div className="vidas-sois" aria-hidden="true">
        {Array.from({ length: sois + APAGADOS }, (_, i) => <span key={i} className={`sun ${i < acesos ? "on" : ""}`} />)}
      </div>
      {legenda && (
        <p className="vidas-l">
          {porSol === 1 ? "Cada sol aceso é uma vida." : `Cada sol aceso são ${fmt(porSol)} vidas.`} Os apagados são os próximos que queremos acender.
        </p>
      )}
    </div>
  );
}
