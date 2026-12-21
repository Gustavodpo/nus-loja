"use client";

import { useEffect } from "react";
import { origemDaUrl, rastrear } from "@/lib/rastreio";

/** Conta uma visualização da página do produto. */
export function RastreioView({ slug }: { slug: string }) {
  useEffect(() => { rastrear("view", slug); }, [slug]);
  return null;
}

/**
 * Fica no layout raiz. Quando a pessoa chega por um link com origem
 * (NFC/QR do mostruário, Instagram...), registra um "scan" uma vez.
 */
export function RastreioOrigem() {
  useEffect(() => {
    if (!origemDaUrl()) return;
    const m = window.location.pathname.match(/^\/produto\/([a-z0-9-]+)/);
    rastrear("scan", m?.[1]);
  }, []);
  return null;
}
