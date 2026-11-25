"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { brl } from "@/lib/format";
import { useCart } from "./CartProvider";
import { Icon, Sun } from "./icons";

export function CartDrawer() {
  const { open, setOpen, itens, setQtd, subtotal, toastMsg } = useCart();

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [setOpen]);

  return (
    <>
      <div className={`scrim ${open ? "show" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "show" : ""}`} aria-hidden={!open} aria-label="Sacola">
        <div className="dr-head">
          <h3>Sacola</h3>
          <button className="icon-btn" aria-label="Fechar sacola" onClick={() => setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        {itens.length > 0 && (
          <div className="dr-free">
            <Icon name="truck" />
            Frete grátis garantido pra todo o Brasil
          </div>
        )}
        <div className="dr-items">
          {itens.length === 0 ? (
            <div className="dr-empty">
              <Sun />
              <div>
                <b style={{ color: "var(--ink)", fontSize: 17 }}>Sua sacola está vazia</b>
                <br />
                Que tal começar pelos mais pedidos?
              </div>
              <Link href="/colecao" className="btn btn-ink" onClick={() => setOpen(false)}>
                Ver modelos
              </Link>
            </div>
          ) : (
            itens.map(({ p, qtd }) => (
              <div className="li" key={p.slug}>
                <Link href={`/produto/${p.slug}`} className="li-img" onClick={() => setOpen(false)}>
                  <Image src={p.imagem} alt="" fill sizes="84px" />
                </Link>
                <div>
                  <b>{p.nomeCompleto}</b>
                  <small>{p.formato} · {p.armacao}</small>
                  <div className="qty">
                    <button aria-label="Diminuir" onClick={() => setQtd(p.slug, qtd - 1)}>−</button>
                    <output>{qtd}</output>
                    <button aria-label="Aumentar" onClick={() => setQtd(p.slug, qtd + 1)}>+</button>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="price" style={{ fontWeight: 600 }}>{brl(p.preco * qtd)}</span>
                  <br />
                  <button className="rm" onClick={() => setQtd(p.slug, 0)}>Remover</button>
                </div>
              </div>
            ))
          )}
        </div>
        {itens.length > 0 && (
          <div className="dr-foot">
            <div className="sum-row"><span>Subtotal</span><span className="price">{brl(subtotal)}</span></div>
            <div className="sum-row"><span>Frete</span><span className="ok">Grátis</span></div>
            <div className="sum-row total"><span>Total</span><span className="price">{brl(subtotal)}</span></div>
            <Link href="/checkout" className="btn btn-ink block" onClick={() => setOpen(false)}>
              Finalizar compra <Icon name="arrow" />
            </Link>
            <div style={{ textAlign: "center", fontSize: 12, color: "var(--muted)" }}>Pix ou cartão · pagamento seguro</div>
          </div>
        )}
      </aside>
      <div className={`toast ${toastMsg ? "show" : ""}`} role="status" aria-live="polite">
        <Sun />
        <span>{toastMsg}</span>
      </div>
    </>
  );
}
