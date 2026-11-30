import "server-only";
import { ESTOQUE, ESTOQUE_CONTADO_EM } from "@/data/products";
import { supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Pedido aguardando pagamento segura a peça por este tempo. */
const RESERVA_MIN = 30;

/**
 * Unidades já vendidas/reservadas por modelo desde a contagem do estoque.
 * Conta pedidos pagos/enviados/entregues e os que aguardam pagamento há
 * menos de RESERVA_MIN minutos (Pix gerado, cartão em análise).
 */
async function vendidos(): Promise<Record<string, number>> {
  if (!supabaseConfigurado()) return {};
  const limite = new Date(Date.now() - RESERVA_MIN * 60_000).toISOString();
  const { data, error } = await supabaseAdmin()
    .from("orders")
    .select("status, created_at, itens:order_items(slug, qtd)")
    .gte("created_at", ESTOQUE_CONTADO_EM)
    .in("status", ["pago", "enviado", "entregue", "aguardando_pagamento"]);
  if (error) throw new Error(error.message);
  const out: Record<string, number> = {};
  for (const o of data as { status: string; created_at: string; itens: { slug: string; qtd: number }[] }[]) {
    if (o.status === "aguardando_pagamento" && o.created_at < limite) continue;
    for (const i of o.itens ?? []) out[i.slug] = (out[i.slug] ?? 0) + i.qtd;
  }
  return out;
}

/** Disponível agora por modelo (só os que têm estoque controlado). */
export async function estoqueAtual(): Promise<Record<string, number>> {
  let v: Record<string, number> = {};
  try {
    v = await vendidos();
  } catch (e) {
    // sem banco: usa a contagem pura (o checkout confere de novo)
    console.error("[estoque] não consegui ler os pedidos:", e instanceof Error ? e.message : e);
  }
  return Object.fromEntries(Object.entries(ESTOQUE).map(([slug, n]) => [slug, Math.max(0, n - (v[slug] ?? 0))]));
}
