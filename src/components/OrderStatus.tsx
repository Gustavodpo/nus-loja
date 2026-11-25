"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

/** Consulta o status a cada 5s enquanto aguarda o Pix; recarrega a página quando muda. */
export function OrderPoller({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  useEffect(() => {
    if (status !== "aguardando_pagamento") return;
    const t = setInterval(async () => {
      const r = await fetch(`/api/pedidos/${id}`, { cache: "no-store" }).catch(() => null);
      const j = r && r.ok ? await r.json() : null;
      if (j && j.status !== status) router.refresh();
    }, 5000);
    return () => clearInterval(t);
  }, [id, status, router]);
  return null;
}

export function PixTimer({ expiraEm }: { expiraEm: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const calc = () => setLeft(Math.max(0, Math.floor((new Date(expiraEm).getTime() - Date.now()) / 1000)));
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [expiraEm]);
  if (left === null) return <div className="timer">--:--</div>;
  if (left > 3600) {
    // Asaas às vezes devolve validade longa (data de vencimento); mostra a data
    return <div className="timer" style={{ fontSize: 18 }}>até {new Date(expiraEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</div>;
  }
  return <div className="timer">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</div>;
}

export function CopyPix({ code }: { code: string }) {
  const { toast } = useCart();
  return (
    <button
      className="btn btn-ink block"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          toast("Código copiado");
        } catch {
          const r = document.createRange();
          r.selectNodeContents(document.getElementById("pixCode")!);
          const s = getSelection();
          s?.removeAllRanges();
          s?.addRange(r);
          toast("Código selecionado, é só copiar");
        }
      }}
    >
      Copiar código Pix
    </button>
  );
}

export function SimularPagamento({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button className="btn btn-line block" onClick={async () => { await fetch(`/api/dev/simular-pagamento/${id}`, { method: "POST" }); router.refresh(); }}>
      Simular pagamento (modo teste)
    </button>
  );
}
