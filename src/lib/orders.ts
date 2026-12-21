import "server-only";
import type { Canal } from "@/config/pontos";
import { supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type OrderStatus =
  | "aguardando_pagamento"
  | "pago"
  | "enviado"
  | "entregue"
  | "cancelado"
  | "recusado"
  | "expirado";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando_pagamento: "Aguardando pagamento",
  pago: "Pago",
  enviado: "Enviado",
  entregue: "Entregue",
  cancelado: "Cancelado",
  recusado: "Cartão recusado",
  expirado: "Pix expirado",
};

export type Endereco = {
  cep: string; rua: string; numero: string; complemento?: string;
  bairro: string; cidade: string; uf: string;
};

/** pix/cartao = cobrados pela Asaas; dinheiro/maquininha = venda registrada à mão no admin. */
export type Metodo = "pix" | "cartao" | "dinheiro" | "maquininha";
export const METODO_LABEL: Record<Metodo, string> = {
  pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro", maquininha: "Maquininha",
};

export type OrderItem = { slug: string; nome: string; qtd: number; preco_unit: number };

export type Order = {
  id: string;
  numero: number;
  status: OrderStatus;
  metodo: Metodo;
  /** "site" = entrega pelos Correios; chave de ponto = retirada na hora no mostruário. */
  canal: Canal;
  parcelas: number;
  subtotal: number;
  desconto: number;
  total: number;
  cupom: string | null;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  /** null nas vendas de mostruário (sem entrega). */
  endereco: Endereco | null;
  itens: OrderItem[];
  payment_provider: string | null;
  payment_id: string | null;
  pix_payload: string | null;
  pix_qr: string | null;
  pix_expira_em: string | null;
  rastreio: string | null;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
};

export type NewOrder = Omit<
  Order,
  | "id" | "numero" | "status" | "created_at" | "paid_at" | "shipped_at" | "rastreio"
  | "payment_provider" | "payment_id" | "pix_payload" | "pix_qr" | "pix_expira_em"
> & {
  /** Venda presencial já recebida: nasce entregue (só o admin usa). */
  status?: OrderStatus;
  paid_at?: string | null;
  shipped_at?: string | null;
};

export const codigoPedido = (n: number) => `NUS-${String(n).padStart(4, "0")}`;

/* ------------------------------------------------------------------ */
/* Repositório: Supabase quando configurado, memória quando não.       */
/* A memória serve só para rodar local (npm run dev) sem banco: some    */
/* ao reiniciar e NÃO funciona em produção (serverless).                */
/* ------------------------------------------------------------------ */

const mem = globalThis as unknown as { __nusOrders?: Map<string, Order>; __nusSeq?: number };
mem.__nusOrders ??= new Map();
mem.__nusSeq ??= 0;

export async function createOrder(o: NewOrder): Promise<Order> {
  if (!supabaseConfigurado()) {
    const order: Order = {
      status: "aguardando_pagamento", paid_at: null, shipped_at: null,
      ...o, id: crypto.randomUUID(), numero: ++mem.__nusSeq!,
      payment_provider: null, payment_id: null, pix_payload: null, pix_qr: null, pix_expira_em: null,
      rastreio: null, created_at: new Date().toISOString(),
    };
    mem.__nusOrders!.set(order.id, order);
    return order;
  }
  const { itens, ...head } = o;
  const sb = supabaseAdmin();
  const { data, error } = await sb.from("orders").insert(head).select("*").single();
  if (error) throw new Error("Erro ao criar pedido: " + error.message);
  const { error: e2 } = await sb
    .from("order_items")
    .insert(itens.map((i) => ({ ...i, order_id: data.id })));
  if (e2) throw new Error("Erro ao salvar itens: " + e2.message);
  return { ...(data as Order), itens };
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!supabaseConfigurado()) return mem.__nusOrders!.get(id) ?? null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabaseAdmin()
    .from("orders")
    .select("*, itens:order_items(slug, nome, qtd, preco_unit)")
    .eq("id", id)
    .maybeSingle();
  return (data as Order) ?? null;
}

export async function findOrderByPayment(paymentId: string): Promise<Order | null> {
  if (!supabaseConfigurado())
    return [...mem.__nusOrders!.values()].find((o) => o.payment_id === paymentId) ?? null;
  const { data } = await supabaseAdmin()
    .from("orders")
    .select("*, itens:order_items(slug, nome, qtd, preco_unit)")
    .eq("payment_id", paymentId)
    .maybeSingle();
  return (data as Order) ?? null;
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { itens, ...rest } = patch;
  if (!supabaseConfigurado()) {
    const cur = mem.__nusOrders!.get(id);
    if (cur) mem.__nusOrders!.set(id, { ...cur, ...rest });
    return;
  }
  const { error } = await supabaseAdmin().from("orders").update(rest).eq("id", id);
  if (error) throw new Error("Erro ao atualizar pedido: " + error.message);
}

export async function listOrders(limit = 200): Promise<Order[]> {
  if (!supabaseConfigurado())
    return [...mem.__nusOrders!.values()].sort((a, b) => b.numero - a.numero);
  const { data, error } = await supabaseAdmin()
    .from("orders")
    .select("*, itens:order_items(slug, nome, qtd, preco_unit)")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data as Order[];
}

/**
 * Marca como pago (idempotente: só muda se ainda estava aguardando).
 * Compra feita no mostruário não tem entrega: o cliente já levou o óculos,
 * então o pedido vai direto para "entregue" (não aparece em "pra enviar").
 */
export async function marcarPago(order: Order) {
  if (order.status !== "aguardando_pagamento" && order.status !== "expirado") return;
  const agora = new Date().toISOString();
  const retirada = (order.canal ?? "site") !== "site";
  await updateOrder(order.id, retirada
    ? { status: "entregue", paid_at: agora, shipped_at: agora }
    : { status: "pago", paid_at: agora });
}
