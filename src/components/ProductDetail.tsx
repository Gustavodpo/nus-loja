"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COLECOES, STORE } from "@/config/store";
import { brl } from "@/lib/format";
import type { ProductView } from "@/lib/pricing";
import { MODELOS_3D } from "@/data/modelos3d";
import { useCart } from "./CartProvider";
import { Viewer3D } from "./Viewer3D";
import { Icon, Sun } from "./icons";

const swatch = (p: ProductView) =>
  p.cor2 ? `linear-gradient(135deg,${p.cor} 55%,${p.cor2} 55%)` : p.cor;

export function Gallery({ p }: { p: ProductView }) {
  const modelo = MODELOS_3D[p.slug];
  const imgs: { src: string; label: string; detail?: boolean; tresD?: boolean }[] = [
    ...(modelo ? [{ src: p.imagem, label: "Ver em 3D", tresD: true }] : []),
    { src: p.imagem, label: "Frente" },
    ...(p.imagemAlt ? [{ src: p.imagemAlt, label: "Lateral" }] : []),
    { src: p.imagem, label: "Detalhe da logo", detail: true },
  ];
  const [sel, setSel] = useState(0);
  const [origin, setOrigin] = useState<string | undefined>();
  const [hover, setHover] = useState(false);
  const cur = imgs[sel];
  const zoom = hover || cur.detail;

  return (
    <div className={`gallery${p.estoque === 0 ? " soldout" : ""}`}>
      <div className="thumbs">
        {imgs.map((m, i) => (
          <button key={i} className={`thumb ${i === sel ? "on" : ""} ${m.detail ? "detail" : ""}`} aria-label={m.label} onClick={() => { setSel(i); setOrigin(m.detail ? "70% 46%" : undefined); }}>
            <Image src={m.src} alt="" fill sizes="84px" />
            {m.tresD && <span className="thumb-3d">3D</span>}
          </button>
        ))}
      </div>
      {cur.tresD && modelo ? (
        <div className="g-main g-3d">
          <Viewer3D src={modelo} alt={`Óculos ${p.nomeCompleto} em 3D`} />
        </div>
      ) : (
      <div
        className={`g-main ${zoom ? "zoom" : ""}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setHover(true);
        }}
        onMouseLeave={() => { setHover(false); if (!cur.detail) setOrigin(undefined); }}
      >
        <Image src={cur.src} alt={`Óculos ${p.nomeCompleto}`} fill priority sizes="(min-width:980px) 55vw, 100vw" style={{ transformOrigin: origin }} />
        <span className="g-hint">Passe o mouse pra ampliar</span>
      </div>
      )}
    </div>
  );
}

export function BuyBox({ p, familia }: { p: ProductView; familia: ProductView[] }) {
  const { add, setOpen } = useCart();
  const [q, setQ] = useState(1);
  const btn = useRef<HTMLButtonElement>(null);
  const [sticky, setSticky] = useState(false);

  useEffect(() => {
    const el = btn.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const max = p.estoque ?? 20;
  const esgotado = max <= 0;
  const parcela = STORE.parcelasMax > 1 ? `ou ${STORE.parcelasMax}x de ${brl(p.preco / STORE.parcelasMax)} sem juros no cartão` : "no cartão ou Pix";
  const pix = STORE.descontoPixPct > 0 ? ` · ${STORE.descontoPixPct}% off no Pix` : "";

  return (
    <div className="buy">
      <div className="buy-top">
        <span className={`chip ${p.linha === "esportivo" ? "dark" : ""}`}>{p.colecao ? `Coleção ${COLECOES[p.colecao].nome}` : p.linha === "casual" ? "Linha casual" : "Linha esportiva"}</span>
        <span className="chip">{p.formato}</span>
        {p.novidade && <span className="chip chip-new">Acabou de chegar</span>}
      </div>
      <h1 className="display">
        {p.nome}
        {p.variante && <> <span className="serif" style={{ fontSize: ".7em" }}>{p.variante}</span></>}
      </h1>
      <p className="lead">{p.descricao}</p>
      <div className="price-row">
        {p.precoAntigo && <s className="de">{brl(p.precoAntigo)}</s>}
        <span className="big price">{brl(p.preco)}</span>
        <small>{parcela}{pix}</small>
      </div>
      <div>
        <div className="opt-label"><b>Cor</b><span>{p.variante ?? p.armacao}</span></div>
        <div className="colors">
          {familia.length > 1 ? (
            familia.map((x) => (
              <Link key={x.slug} href={`/produto/${x.slug}`} className={`color ${x.slug === p.slug ? "on" : ""}`} scroll={false}>
                <span className="sw" style={{ background: swatch(x) }} />{x.variante}
              </Link>
            ))
          ) : (
            <span className="color on"><span className="sw" style={{ background: swatch(p) }} />{p.armacao.split(",")[0]}</span>
          )}
        </div>
      </div>
      {esgotado ? (
        <div className="buy-actions">
          <a
            ref={btn as unknown as React.Ref<HTMLAnchorElement>}
            className="btn btn-ghost-ink block"
            href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`Oi! Quero ser avisado quando o ${p.nomeCompleto} voltar.`)}`}
            target="_blank"
            rel="noopener"
          >
            Volta em breve · me avise no WhatsApp
          </a>
        </div>
      ) : (
        <div className="buy-actions">
          <div className="qty">
            <button aria-label="Diminuir" onClick={() => setQ(Math.max(1, q - 1))}>−</button>
            <output>{q}</output>
            <button aria-label="Aumentar" onClick={() => setQ(Math.min(max, q + 1))} disabled={q >= max}>+</button>
          </div>
          <button ref={btn} className="btn btn-ink block" onClick={() => { add(p.slug, q); setTimeout(() => setOpen(true), 350); }}>
            Adicionar à sacola · {brl(p.preco * q)}
          </button>
        </div>
      )}
      {MODELOS_3D[p.slug] && (
        <Link href={`/provador?modelo=${p.slug}`} className="btn btn-ghost-ink block" style={{ marginTop: 10 }}>
          Provar no rosto pela câmera
        </Link>
      )}
      {p.estoque === 1 ? (
        <p className="stock-low"><b className="last">Última unidade</b></p>
      ) : !esgotado && p.estoque !== undefined ? (
        <p className="stock-low"><b>Últimas unidades</b></p>
      ) : null}
      <div className="ship">
        <div className="ship-row"><Icon name="truck" /><div><b>Frete grátis pra todo o Brasil</b><span>Receba em até {STORE.prazoEntregaDias} dias, pelos Correios, com código de rastreio.</span></div></div>
        <div className="ship-row"><Icon name="pix" /><div><b>Pix com aprovação na hora</b><span>Ou cartão de crédito. Pagamento seguro pela Asaas.</span></div></div>
        <div className="ship-row"><Icon name="swap" /><div><b>{STORE.diasTroca} dias pra trocar ou devolver</b><span>Contados a partir do recebimento.</span></div></div>
        <div className="ship-row"><Sun style={{ width: 22, flex: "none", color: "var(--sun-deep)" }} /><div><b>Compra com propósito</b><span>Parte dos lucros vai pra instituições de caridade.</span></div></div>
      </div>
      <div className="acc">
        <details open>
          <summary>Detalhes<i /></summary>
          <div className="body">
            <dl className="spec">
              <dt>Formato</dt><dd>{p.formato}</dd>
              <dt>Armação</dt><dd>{p.armacao}</dd>
              <dt>Lente</dt><dd>{p.lente}</dd>
              <dt>Material da lente</dt><dd>{STORE.lentes.material}</dd>
              <dt>Proteção UV</dt><dd>{p.protecaoUV ?? STORE.lentes.protecao}</dd>
              <dt>Medidas</dt><dd style={p.medidas ? undefined : { color: "var(--muted)" }}>{p.medidas ?? "a confirmar (lente, ponte, haste)"}</dd>
            </dl>
          </div>
        </details>
        <details open><summary>Lentes<i /></summary><div className="body">{STORE.lentes.texto}</div></details>
        <details><summary>O que vem na caixa<i /></summary><div className="body">Óculos {p.nomeCompleto} e embalagem NUS. Itens extras (case, flanela) a definir.</div></details>
        <details><summary>Cuidados<i /></summary><div className="body">Limpe com flanela seca ou levemente úmida. Evite deixar no painel do carro e guarde sempre com as lentes pra cima.</div></details>
      </div>
      <div className={`sticky-buy ${sticky ? "show" : ""}`}>
        <div className="meta"><b>{p.nomeCompleto}</b><span>{p.precoAntigo && <s className="de">{brl(p.precoAntigo)}</s>}{brl(p.preco)} · frete grátis</span></div>
        {esgotado ? <span className="chip dark">Volta em breve</span> : <button className="btn btn-ink" onClick={() => add(p.slug)}>Adicionar</button>}
      </div>
    </div>
  );
}
