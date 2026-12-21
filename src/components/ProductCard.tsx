"use client";

import Image from "next/image";
import Link from "next/link";
import { brl } from "@/lib/format";
import type { ProductView } from "@/lib/pricing";
import { rastrear } from "@/lib/rastreio";
import { useCart } from "./CartProvider";
import { Icon } from "./icons";

export function ProductCard({ p, priority }: { p: ProductView; priority?: boolean }) {
  const { add } = useCart();
  const esgotado = p.estoque === 0;
  return (
    <article className={`card${esgotado ? " soldout" : ""}`}>
      <Link href={`/produto/${p.slug}`} onClick={() => rastrear("clique", p.slug)} className="card-img" aria-label={p.nomeCompleto}>
        <Image src={p.imagem} alt={`Óculos ${p.nomeCompleto}`} fill sizes="(min-width:1200px) 25vw, (min-width:760px) 33vw, 50vw" className={p.imagemAlt ? "has-alt" : ""} priority={priority} />
        {p.imagemAlt && <Image className="alt" src={p.imagemAlt} alt="" fill sizes="(min-width:1200px) 25vw, 33vw" />}
        <span className="chips">
          {p.novidade && !esgotado && <span className="chip chip-new">Acabou de chegar</span>}
          {esgotado ? <span className="chip dark">Volta em breve</span> : p.estoque === 1 ? <span className="chip chip-last">Última unidade</span> : p.estoque !== undefined ? <span className="chip chip-hot">Últimas unidades</span> : null}
        </span>
      </Link>
      {!esgotado && <button className="quick" aria-label={`Adicionar ${p.nomeCompleto} à sacola`} onClick={() => add(p.slug)}>
        <Icon name="plus" />
      </button>}
      <Link href={`/produto/${p.slug}`} onClick={() => rastrear("clique", p.slug)} className="card-info">
        <h3>{p.nomeCompleto}</h3>
        <span className="price">{p.precoAntigo && <s className="de">{brl(p.precoAntigo)}</s>}{brl(p.preco)}</span>
      </Link>
      <div className="card-sub">{p.formato} · {p.armacao}</div>
    </article>
  );
}
