"use client";

import Link from "next/link";
import { useState } from "react";
import { COLECOES, type Colecao } from "@/config/store";
import type { ProductView } from "@/lib/pricing";
import { Icon } from "./icons";
import { ProductCard } from "./ProductCard";

type Aba = "todas" | Colecao;

/**
 * "Escolha a sua luz": os óculos disponíveis (com estoque), com abas por linha.
 * Os "Volta em breve" ficam de fora; aparecem só na página da coleção.
 */
export function Vitrine({ items, max = 8 }: { items: ProductView[]; max?: number }) {
  const [aba, setAba] = useState<Aba>("todas");
  const disp = items.filter((p) => p.estoque !== 0);
  const cols = (Object.keys(COLECOES) as Colecao[]).filter((c) => disp.some((p) => p.colecao === c));
  // Em "Todas", intercala as linhas para a primeira fileira mostrar um pouco de cada.
  const porLinha = cols.map((c) => disp.filter((p) => p.colecao === c));
  const misturada = Array.from({ length: Math.max(0, ...porLinha.map((l) => l.length)) }, (_, i) => porLinha.map((l) => l[i])).flat().filter((p) => !!p);
  const lista = aba === "todas" ? misturada : disp.filter((p) => p.colecao === aba);
  const href = aba === "todas" ? "/colecao" : `/colecao/${aba}`;

  return (
    <>
      <div className="sec-head">
        <div>
          <div className="eyebrow">{disp.length} modelos disponíveis</div>
          <h2 className="h2">Escolha a sua luz</h2>
        </div>
        <Link className="link-arrow" href={href}>Ver todos <Icon name="arrow" /></Link>
      </div>
      <div className="vit-tabs" role="tablist" aria-label="Linhas">
        {(["todas", ...cols] as Aba[]).map((k) => {
          const n = k === "todas" ? disp.length : disp.filter((p) => p.colecao === k).length;
          return (
            <button key={k} role="tab" aria-selected={aba === k} className={`fchip ${aba === k ? "on" : ""}`} onClick={() => setAba(k)}>
              {k === "todas" ? "Todas" : COLECOES[k].nome} <small>{n}</small>
            </button>
          );
        })}
      </div>
      <div className="grid">
        {lista.slice(0, max).map((p) => <ProductCard key={p.slug} p={p} />)}
      </div>
      {lista.length > max && (
        <div className="vit-more">
          <Link href={href} className="btn btn-line">
            Ver os {lista.length} {aba === "todas" ? "modelos" : `da ${COLECOES[aba].nome}`} <Icon name="arrow" />
          </Link>
        </div>
      )}
    </>
  );
}
