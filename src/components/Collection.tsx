"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CAMPANHA } from "@/config/campanha";
import { FORMATOS } from "@/data/products";
import type { ColecaoOuTodos } from "@/lib/collection";
import type { ProductView } from "@/lib/pricing";
import { ProductCard } from "./ProductCard";

type L = ColecaoOuTodos | "novidades";
const TITULO: Record<L, string> = { novidades: CAMPANHA.nome, todos: "Todos", solis: "Solis", aurora: "Aurora", vanguard: "Vanguard", noir: "Noir" };
const HREF: Record<L, string> = { novidades: "/novidades", todos: "/colecao", solis: "/colecao/solis", aurora: "/colecao/aurora", vanguard: "/colecao/vanguard", noir: "/colecao/noir" };

export function Collection({ linha, items, lead }: { linha: L; items: ProductView[]; lead: string }) {
  const sp = useSearchParams();
  const router = useRouter();
  const formato = sp.get("formato");
  const filtrados = items.filter((p) => (linha === "todos" || linha === "novidades" || p.colecao === linha) && (!formato || p.formato === formato));
  // Disponíveis primeiro; os "Volta em breve" vão pro fim da lista.
  const list = [...filtrados.filter((p) => p.estoque !== 0), ...filtrados.filter((p) => p.estoque === 0)];
  const setFormato = (f: string | null) => {
    const q = f && f !== formato ? `?formato=${encodeURIComponent(f)}` : "";
    router.replace(HREF[linha] + q, { scroll: false });
  };

  return (
    <>
      <section className="col-hero wrap">
        <div className="eyebrow">{linha === "todos" ? "Coleção 2026" : linha === "novidades" ? "Nova coleção · Acabou de chegar" : "Coleção"}</div>
        <h1 className="display">{linha === "novidades" ? `Coleção ${CAMPANHA.nome}` : TITULO[linha]}<sup>{list.length}</sup></h1>
        <p>{lead}</p>
      </section>
      <div className="filters">
        <div className="wrap">
          {(Object.keys(TITULO) as L[]).map((k) => (
            <Link key={k} href={HREF[k] + (formato ? `?formato=${encodeURIComponent(formato)}` : "")} className={`fchip ${k === linha ? "on" : ""}`} style={{ display: "inline-flex", alignItems: "center" }}>
              {TITULO[k]}
            </Link>
          ))}
          <span className="fsep" />
          {FORMATOS.map((f) => (
            <button key={f} className={`fchip ${formato === f ? "on" : ""}`} onClick={() => setFormato(f)}>{f}</button>
          ))}
          <span className="fcount">{list.length} {list.length === 1 ? "modelo" : "modelos"}</span>
        </div>
      </div>
      <section className="wrap" style={{ paddingBottom: 96 }}>
        <div className="grid">
          {list.length ? (
            list.map((p, i) => <ProductCard key={p.slug} p={p} priority={i < 4} />)
          ) : (
            <div className="empty" style={{ gridColumn: "1/-1" }}>
              Nenhum modelo {formato ? `no formato ${formato.toLowerCase()}` : ""} nessa coleção.{" "}
              <button className="link-arrow" onClick={() => setFormato(null)}>Limpar formato</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
