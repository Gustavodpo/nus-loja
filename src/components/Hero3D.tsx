"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COLECOES, STORE, type Colecao } from "@/config/store";
import { MODELOS_3D } from "@/data/modelos3d";
import { brl } from "@/lib/format";
import type { ProductView } from "@/lib/pricing";
import { Icon } from "./icons";
import { Viewer3D } from "./Viewer3D";

export type HeroItem = { colecao: Colecao; p: ProductView; total: number };

/**
 * Abertura da home: letreiro gigante atrás do óculos em 3D girando sobre o
 * sol, com abas para trocar de coleção.
 */
export function Hero3D({ items }: { items: HeroItem[] }) {
  const [i, setI] = useState(0);
  // Rodízio automático entre as coleções até a pessoa interagir (aba, 3D ou CTA).
  const [auto, setAuto] = useState(true);
  const { colecao, p, total } = items[i];
  const c = COLECOES[colecao];
  const parar = () => setAuto(false);

  useEffect(() => {
    if (!auto || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % items.length), 5000);
    return () => window.clearInterval(t);
  }, [auto, items.length]);

  return (
    <section className="h3d">
      <div className="h3d-type" aria-hidden>
        <span>Seja</span>
        <span>luz.</span>
      </div>
      <div className="wrap h3d-grid">
        <div className="h3d-copy">
          <span className="eyebrow">Coleção 2026 · {items.reduce((a, x) => a + x.total, 0)} modelos</span>
          <h1 className="display">
            Óculos com <span className="serif">propósito</span>
          </h1>
          <p>Uma marca que nasceu em 2019 com uma ideia: entrega. Parte dos lucros vai pra caridade, e o frete é grátis pra todo o Brasil.</p>
          <div className="h3d-tabs" role="tablist" aria-label="Coleções">
            {items.map((x, k) => (
              <button key={x.colecao} role="tab" aria-selected={k === i} className={k === i ? "on" : ""} onClick={() => { parar(); setI(k); }}>
                {COLECOES[x.colecao].nome}
              </button>
            ))}
          </div>
          <div className="hero-ctas">
            <Link href={`/colecao/${colecao}`} className="btn btn-sun">Ver coleção {c.nome} <Icon name="arrow" /></Link>
            <Link href={`/produto/${p.slug}`} className="btn btn-ghost" onClick={parar}>Girar em 360°</Link>
          </div>
        </div>

        <div className="h3d-stage">
          <div className="h3d-sun" />
          {/* Os três ficam montados e trocam com fade, sem tela vazia entre um e outro. */}
          {items.map((x, k) => {
            const s = MODELOS_3D[x.p.slug];
            return s ? (
              <div key={x.colecao} className={`h3d-model${k === i ? " on" : ""}`} aria-hidden={k !== i}>
                <Viewer3D src={s} alt={`Óculos ${x.p.nomeCompleto} em 3D`} onInteract={parar} />
              </div>
            ) : null;
          })}
          <div className="h3d-chips">
            <span className="h3d-chip"><b>Frete grátis</b>pra todo o Brasil</span>
            <span className="h3d-chip"><b>{STORE.parcelasMax}x sem juros</b>no cartão</span>
            <span className="h3d-chip"><b>UV400</b>lente em policarbonato</span>
          </div>
          <Link key={p.slug} href={`/produto/${p.slug}`} className="h3d-tag">
            <span>
              <b>{p.nomeCompleto}</b>
              <small>{c.resumo.split(".")[0]} · {total} modelos</small>
            </span>
            <span className="h3d-price">
              <s>{brl(c.precoDe)}</s>
              {brl(c.preco)}
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
