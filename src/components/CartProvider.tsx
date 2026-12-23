"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ProductView } from "@/lib/pricing";
import { rastrear } from "@/lib/rastreio";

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
      setLines(
        saved
          .map((l) => {
            const p = catalog.find((x) => x.slug === l.slug);
            return p ? { ...l, qtd: Math.min(l.qtd, p.estoque ?? 20) } : null;
          })
          .filter((l): l is Line => !!l && l.qtd > 0),
      );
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
    const max = p.estoque ?? 20;
    const tem = cur?.qtd ?? 0;
    if (max <= 0) return toast(`${p.nomeCompleto} volta em breve`);
    if (tem >= max) return toast(max === 1 ? "Só temos 1 unidade desse modelo" : `Só temos ${max} unidades desse modelo`);
    const n = Math.min(qtd, max - tem);
    persist(cur ? lines.map((l) => (l.slug === slug ? { ...l, qtd: l.qtd + n } : l)) : [...lines, { slug, qtd: n }]);
    setBump((b) => b + 1);
    rastrear("sacola", slug);
    toast(n < qtd ? `Só tinha ${max} em estoque: ${max} na sacola` : `${p.nomeCompleto} foi pra sacola`);
  };
  const setQtd = (slug: string, qtd: number) => {
    const max = catalog.find((x) => x.slug === slug)?.estoque ?? 20;
    if (qtd > max) return toast(max <= 0 ? "Esse modelo volta em breve" : max === 1 ? "Só temos 1 unidade desse modelo" : `Só temos ${max} unidades desse modelo`);
    persist(qtd <= 0 ? lines.filter((l) => l.slug !== slug) : lines.map((l) => (l.slug === slug ? { ...l, qtd } : l)));
  };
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
