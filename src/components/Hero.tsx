"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { brl } from "@/lib/format";
import type { ProductView } from "@/lib/pricing";

/** O sol amarelo nascendo atrás do óculos, alternando modelos a cada 4,5s. */
export function HeroStage({ items }: { items: ProductView[] }) {
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 4500);
    return () => clearInterval(t);
  }, [items.length, tick]);

  const p = items[i];
  return (
    <div>
      <Link className="stage" href={`/produto/${p.slug}`} style={{ display: "block" }}>
        <div className="disc" />
        {items.map((x, k) => (
          <Image key={x.slug} src={x.imagem} alt={`Óculos ${x.nome}`} fill priority={k === 0} sizes="(min-width:900px) 50vw, 100vw" className={k === i ? "on" : ""} />
        ))}
        <div className="stage-cap">
          <span className="stage-tag"><b>{p.nome}</b><span>{p.formato} · {brl(p.preco)}</span></span>
        </div>
      </Link>
      <div className="dotline">
        {items.map((x, k) => (
          <button key={x.slug + (k === i ? tick : "")} aria-label={`Mostrar ${x.nome}`} className={k === i ? "on" : ""} onClick={() => { setI(k); setTick((t) => t + 1); }} />
        ))}
      </div>
    </div>
  );
}
