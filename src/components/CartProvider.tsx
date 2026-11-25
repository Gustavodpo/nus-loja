"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ProductView } from "@/lib/pricing";

/**
 * Sacola no navegador (localStorage "nus-cart"). O preço mostrado aqui é só
 * informativo: o servidor recalcula tudo no /api/checkout.
 */
type Line = { slug: string; qtd: number };
type Ctx = {
  catalog: ProductView[];
  lines: Line[];
  itens: { p: ProductView; qtd: number }[];
  count: number;
  subtotal: number;
  add: (slug: string, qtd?: number) => void;
  setQtd: (slug: string, qtd: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
  bump: number;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "nus-cart";

export function CartProvider({ catalog, children }: { catalog: ProductView[]; children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]") as Line[];
      setLines(saved.filter((l) => catalog.some((p) => p.slug === l.slug)));
    } catch {
      /* sem storage */
    }
  }, [catalog]);

  const persist = (next: Line[]) => {
    setLines(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* sem storage */
    }
  };

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout((window as unknown as { __nusT?: number }).__nusT);
    (window as unknown as { __nusT?: number }).__nusT = window.setTimeout(() => setToastMsg(null), 2200);
  }, []);

  const add = (slug: string, qtd = 1) => {
    const p = catalog.find((x) => x.slug === slug);
    if (!p) return;
    const cur = lines.find((l) => l.slug === slug);
    persist(cur ? lines.map((l) => (l.slug === slug ? { ...l, qtd: l.qtd + qtd } : l)) : [...lines, { slug, qtd }]);
    setBump((b) => b + 1);
    toast(`${p.nomeCompleto} foi pra sacola`);
  };
  const setQtd = (slug: string, qtd: number) =>
    persist(qtd <= 0 ? lines.filter((l) => l.slug !== slug) : lines.map((l) => (l.slug === slug ? { ...l, qtd } : l)));
  const clear = () => persist([]);

  const itens = useMemo(
    () =>
      lines
        .map((l) => ({ p: catalog.find((x) => x.slug === l.slug)!, qtd: l.qtd }))
        .filter((i) => i.p),
    [lines, catalog],
  );
  const value: Ctx = {
    catalog, lines, itens,
    count: itens.reduce((a, i) => a + i.qtd, 0),
    subtotal: itens.reduce((a, i) => a + i.qtd * i.p.preco, 0),
    add, setQtd, clear, open, setOpen, toast, toastMsg, bump,
  };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}
