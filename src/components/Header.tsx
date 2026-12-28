"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { COLECOES, STORE, type Colecao } from "@/config/store";
import { PRODUCTS } from "@/data/products";
import { useCart } from "./CartProvider";
import { Icon, Logo, Sun } from "./icons";

const AVISOS = [
  "Frete grátis pra todo o Brasil",
  "Pix ou cartão",
  `Receba em até ${STORE.prazoEntregaDias} dias`,
  `${STORE.diasTroca} dias pra trocar ou devolver`,
  "Parte do lucro vai pra caridade",
  STORE.assinatura,
];

const ativos = PRODUCTS.filter((p) => p.ativo);
const conta = (c: Colecao) => ativos.filter((p) => p.colecao === c).length;
const COLS = Object.keys(COLECOES) as Colecao[];

export function Header() {
  const { count, setOpen, bump } = useCart();
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const badge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    const b = badge.current;
    if (!b || !bump) return;
    b.classList.remove("pop");
    void b.offsetWidth;
    b.classList.add("pop");
  }, [bump]);

  const on = (href: string) => (path === href ? "on" : "");

  return (
    <>
      <div className="ann" aria-label="Avisos">
        <div className="ann-track">
          {[0, 1].flatMap((k) =>
            AVISOS.map((t) => (
              <span key={k + t} aria-hidden={k === 1 || undefined}>
                <i className="sun" />
                {t}
              </span>
            )),
          )}
        </div>
      </div>
      <header className={`hd ${scrolled ? "scrolled" : ""}`}>
        <div className="wrap">
          <button className="icon-btn menu-btn" aria-label="Abrir menu" onClick={() => setMenu(true)}>
            <Icon name="menu" />
          </button>
          <nav aria-label="Principal">
            <Link href="/historia" className={on("/historia")}>História</Link>
            <Link href="/impacto" className={on("/impacto")}>Impacto</Link>
            {COLS.map((c) => (
              <Link key={c} href={`/colecao/${c}`} className={on(`/colecao/${c}`)}>{COLECOES[c].nome}</Link>
            ))}
            <Link href="/colecao" className={on("/colecao")}>Todos</Link>
          </nav>
          <Link className="brand" href="/" aria-label="NUS, página inicial">
            <Logo />
          </Link>
          <div className="tools">
            <Link className="icon-btn" aria-label="Ver todos os modelos" href="/colecao">
              <Icon name="search" />
            </Link>
            <button className="icon-btn" aria-label="Abrir sacola" onClick={() => setOpen(true)}>
              <Icon name="bag" />
              <span ref={badge} className={`badge ${count > 0 ? "show" : ""}`}>{count}</span>
            </button>
          </div>
        </div>
      </header>

      <div className={`mnav ${menu ? "show" : ""}`} aria-hidden={!menu}>
        <div className="mnav-top">
          <Logo />
          <button className="icon-btn" aria-label="Fechar menu" onClick={() => setMenu(false)} style={{ color: "var(--paper)" }}>
            <Icon name="close" />
          </button>
        </div>
        <nav>
          <Link className="big" href="/historia">História <small>2019</small></Link>
          <Link className="big" href="/impacto">Impacto</Link>
          {COLS.map((c) => (
            <Link key={c} className="big" href={`/colecao/${c}`}>{COLECOES[c].nome} <small>{conta(c)}</small></Link>
          ))}
          <Link className="big" href="/colecao">Todos <small>{ativos.length}</small></Link>
        </nav>
        <div style={{ marginTop: "auto", color: "#A49D90", fontSize: 14, display: "flex", gap: 10, alignItems: "center" }}>
          <Sun style={{ width: 20, color: "var(--sun)" }} /> Frete grátis pra todo o Brasil
        </div>
      </div>
    </>
  );
}
