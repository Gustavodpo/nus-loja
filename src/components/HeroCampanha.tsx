"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Campanha } from "@/config/campanha";
import { Icon } from "./icons";

/**
 * Abertura da home em modo campanha: artes em tela cheia trocando sozinhas,
 * com o texto da campanha e o botão para os modelos novos.
 * Conteúdo em src/config/campanha.ts.
 */
export function HeroCampanha({ c, novos }: { c: Campanha; novos: number }) {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const n = c.slides.length;
  const s = c.slides[i];
  const fill = (t: string) => t.replace("{n}", String(novos));

  useEffect(() => {
    if (pausa || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setI((k) => (k + 1) % n), c.intervalo * 1000);
    return () => window.clearTimeout(t);
  }, [i, pausa, n, c.intervalo]);

  return (
    <section
      className={`hc t-${s.tema}${pausa ? " paused" : ""}`}
      aria-roledescription="carrossel"
      aria-label={`${c.titulo} ${c.destaque}`}
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      style={{ ["--hc-t" as string]: `${c.intervalo}s` }}
    >
      <div className="hc-slides">
        {c.slides.map((x, k) => (
          <div key={x.desktop} className={`hc-slide${k === i ? " on" : ""}`} aria-hidden={k !== i}>
            <picture>
              <source media="(max-width: 760px)" srcSet={x.mobile} />
              <img src={x.desktop} alt={x.alt} fetchPriority={k === 0 ? "high" : "low"} loading={k === 0 ? "eager" : "lazy"} decoding="async" />
            </picture>
          </div>
        ))}
        <div className="hc-veil" />
      </div>

      <div className="wrap hc-copy">
        <span className="eyebrow"><i className="hc-dot" />{fill(c.eyebrow)}</span>
        <h1 className="display">
          {c.titulo} <span className="serif">{c.destaque}</span>
        </h1>
        <p key={i} className="hc-frase">
          <b>{s.rotulo}</b> {s.frase}
        </p>
        <div className="hero-ctas">
          <Link href={c.cta.href} className="btn btn-sun">{fill(c.cta.texto)} <Icon name="arrow" /></Link>
          {s.link && <Link href={s.link.href} className="btn hc-ghost">{s.link.texto}</Link>}
        </div>
        {n > 1 && (
          <div className="hc-tabs" role="tablist" aria-label="Artes da campanha">
            {c.slides.map((x, k) => (
              <button key={x.desktop} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => { setI(k); setPausa(true); }}>
                <span>{x.rotulo}</span>
                <i key={k === i ? `on-${i}` : "off"} />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
