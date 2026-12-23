"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { origemDaUrl, primeiraVez, rastrear } from "@/lib/rastreio";

/** Conta uma visualização da página do produto. */
export function RastreioView({ slug }: { slug: string }) {
  useEffect(() => { rastrear("view", slug); }, [slug]);
  return null;
}

/**
 * Fica no layout raiz. Quando a pessoa chega por um link com origem
 * (NFC/QR do mostruário, Instagram...), registra um "scan" (uma vez por aba
 * e por origem). Na compra do mostruário, conta o modelo escolhido como clique.
 */
export function RastreioOrigem() {
  const path = usePathname();
  useEffect(() => {
    const origem = origemDaUrl();
    if (!origem) return;
    const produto = path.match(/^\/produto\/([a-z0-9-]+)/)?.[1];
    if (produto || primeiraVez(`nus-scan-${origem}`)) rastrear("scan", produto);
    if (/^\/mostruario\/[a-z0-9-]+\/comprar/.test(path)) {
      const modelo = new URLSearchParams(window.location.search).get("modelo");
      if (modelo) rastrear("clique", modelo);
    }
  }, [path]);
  return null;
}
