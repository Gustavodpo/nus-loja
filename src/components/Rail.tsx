"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ProductView } from "@/lib/pricing";
import { Icon } from "./icons";
import { ProductCard } from "./ProductCard";

export function Rail({ items, eyebrow, title }: { items: ProductView[]; eyebrow: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => {
    const r = ref.current;
    if (r) r.scrollBy({ left: d * (r.querySelector<HTMLElement>(".card")?.offsetWidth ?? 300) * 1.05, behavior: "smooth" });
  };
  return (
    <>
      <div className="sec-head">
        <div><div className="eyebrow">{eyebrow}</div><h2 className="h2">{title}</h2></div>
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <div className="rail-nav">
            <button aria-label="Anterior" onClick={() => go(-1)}><Icon name="left" /></button>
            <button aria-label="Próximo" onClick={() => go(1)}><Icon name="arrow" /></button>
          </div>
          <Link className="link-arrow" href="/colecao">Ver todos <Icon name="arrow" /></Link>
        </div>
      </div>
      <div className="rail" ref={ref}>
        {items.map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
    </>
  );
}
