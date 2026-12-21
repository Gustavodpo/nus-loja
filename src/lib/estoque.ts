import "server-only";
import { ESTOQUE, ESTOQUE_CONTADO_EM } from "@/data/products";
import { LOCAIS, localDoCanal, type Canal, type Local } from "@/config/pontos";
import { supabaseConfigurado } from "@/lib/env";
import { listOrders } from "@/lib/orders";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Pedido aguardando pagamento segura a peça por este tempo. */
export const RESERVA_MIN = 30;

/** Status que contam como venda feita. */
export const STATUS_VENDA = ["pago", "enviado", "entregue"] as const;

/**
 * Estoque de um modelo em um local.
 * `contado` é o que o Gusta contou em `contadoEm` (null = sem controle).
 * Tudo vendido/reservado NAQUELE local depois da contagem é descontado.
 */
export type EstoqueLocal = {
  contado: number | null;
  contadoEm: string | null;
  vendido: number;
  reservado: number;
  disponivel: number | null;
};

export type EstoqueModelo = Record<Local, EstoqueLocal> & {
  /** Vendas pagas de todos os tempos, somando todos os locais. */
  vendidoTotal: number;
};

export type Contagem = { slug: string; local: Local; qtd: number; contado_em: string };

/** Sem banco (npm run dev local): contagens só em memória, como os pedidos. */
const mem = globalThis as unknown as { __nusEstoque?: Map<string, Contagem> };
mem.__nusEstoque ??= new Map();

/** Grava contagens (upsert por modelo+local). */
export async function salvarContagens(linhas: Contagem[]) {
  if (!supabaseConfigurado()) {
    for (const c of linhas) mem.__nusEstoque!.set(`${c.slug}|${c.local}`, c);
    return;
  }
  const { error } = await supabaseAdmin().from("stock_counts").upsert(linhas);
  if (error) throw new Error(error.message);
}
type PedidoEstoque = { status: string; created_at: string; canal: Canal | null; itens: { slug: string; qtd: number }[] };

/**
 * Contagens: tabela public.stock_counts (editada em /admin/estoque).
 * Modelo sem linha na tabela cai no ESTOQUE fixo do código (só o central).
 */
async function contagens(): Promise<Map<string, Contagem>> {
  const out = new Map<string, Contagem>();
  for (const [slug, qtd] of Object.entries(ESTOQUE))
    out.set(`${slug}|central`, { slug, local: "central", qtd, contado_em: ESTOQUE_CONTADO_EM });
  if (!supabaseConfigurado()) {
    for (const [k, c] of mem.__nusEstoque!) out.set(k, c);
    return out;
  }
  const { data, error } = await supabaseAdmin().from("stock_counts").select("slug, local, qtd, contado_em");
  if (error) throw new Error(error.message);
  for (const c of data as Contagem[]) out.set(`${c.slug}|${c.local}`, c);
  return out;
}

async function pedidos(): Promise<PedidoEstoque[]> {
  if (!supabaseConfigurado()) return listOrders();
  const { data, error } = await supabaseAdmin()
    .from("orders")
    .select("status, created_at, canal, itens:order_items(slug, qtd)")
    .in("status", [...STATUS_VENDA, "aguardando_pagamento"]);
  if (error) throw new Error(error.message);
  return data as PedidoEstoque[];
}

/** Estoque detalhado de todos os modelos (por local). Usado no admin. */
export async function estoqueDetalhado(): Promise<Record<string, EstoqueModelo>> {
  const [cont, peds] = await Promise.all([contagens(), pedidos()]);
  const limite = new Date(Date.now() - RESERVA_MIN * 60_000).toISOString();
  const out: Record<string, EstoqueModelo> = {};
  const modelo = (slug: string) =>
    (out[slug] ??= {
      vendidoTotal: 0,
      ...(Object.fromEntries(
        LOCAIS.map((l) => {
          const c = cont.get(`${slug}|${l}`);
          return [l, { contado: c?.qtd ?? null, contadoEm: c?.contado_em ?? null, vendido: 0, reservado: 0, disponivel: null }];
        }),
      ) as Record<Local, EstoqueLocal>),
    });
  for (const c of cont.values()) modelo(c.slug);

  for (const p of peds) {
    const pago = (STATUS_VENDA as readonly string[]).includes(p.status);
    const reserva = p.status === "aguardando_pagamento" && p.created_at >= limite;
    if (!pago && !reserva) continue;
    const local = localDoCanal(p.canal ?? "site");
    for (const i of p.itens ?? []) {
      const m = modelo(i.slug);
      if (pago) m.vendidoTotal += i.qtd;
      const e = m[local];
      if (!e || e.contado === null || !e.contadoEm || Date.parse(p.created_at) < Date.parse(e.contadoEm)) continue;
      if (pago) e.vendido += i.qtd;
      else e.reservado += i.qtd;
    }
  }
  for (const m of Object.values(out))
    for (const l of LOCAIS) {
      const e = m[l];
      if (e.contado !== null) e.disponivel = Math.max(0, e.contado - e.vendido - e.reservado);
    }
  return out;
}

/**
 * Disponível agora por modelo em um local (só os que têm estoque controlado).
 * O site usa o "central"; a compra no mostruário usa o do ponto.
 */
export async function estoqueAtual(local: Local = "central"): Promise<Record<string, number>> {
  try {
    const det = await estoqueDetalhado();
    const out: Record<string, number> = {};
    for (const [slug, m] of Object.entries(det)) if (m[local].disponivel !== null) out[slug] = m[local].disponivel!;
    return out;
  } catch (e) {
    // sem banco: usa a contagem pura do código (o checkout confere de novo)
    console.error("[estoque] não consegui ler o banco:", e instanceof Error ? e.message : e);
    return local === "central" ? { ...ESTOQUE } : {};
  }
}
