import "server-only";
import { supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * Cupons de desconto (tabela public.coupons no Supabase).
 * O Gusta cria/desativa pelo /admin/cupons e vale na hora: o checkout
 * sempre consulta o banco e recalcula o desconto no servidor.
 */
export type Cupom = {
  codigo: string;
  pct: number;
  ativo: boolean;
  /** Só vale para CPF que ainda não tem nenhum pedido pago. */
  primeira_compra: boolean;
  created_at: string;
};

export const normalizarCodigo = (s: string) => s.trim().toUpperCase().replace(/\s+/g, "");

/** Status que contam como "já comprou" / "cupom usado". */
const PAGOS = ["pago", "enviado", "entregue"];

export async function listarCupons(): Promise<(Cupom & { usos: number })[]> {
  if (!supabaseConfigurado()) return [];
  const sb = supabaseAdmin();
  const { data, error } = await sb.from("coupons").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const { data: usos } = await sb.from("orders").select("cupom").not("cupom", "is", null).in("status", PAGOS);
  const cont: Record<string, number> = {};
  for (const u of (usos ?? []) as { cupom: string }[]) cont[u.cupom] = (cont[u.cupom] ?? 0) + 1;
  return (data as Cupom[]).map((c) => ({ ...c, pct: Number(c.pct), usos: cont[c.codigo] ?? 0 }));
}

export type ResultadoCupom = { ok: true; codigo: string; pct: number } | { ok: false; erro: string };

/**
 * Valida um cupom. Sem CPF, a regra de primeira compra não é checada
 * (o checkout chama de novo com CPF antes de cobrar).
 */
export async function validarCupom(codigoBruto: string, cpf?: string): Promise<ResultadoCupom> {
  const codigo = normalizarCodigo(codigoBruto);
  if (!codigo) return { ok: false, erro: "Digite o cupom" };
  if (!supabaseConfigurado()) return { ok: false, erro: "Cupom inválido" };
  const sb = supabaseAdmin();
  const { data } = await sb.from("coupons").select("*").eq("codigo", codigo).maybeSingle();
  const c = data as Cupom | null;
  if (!c || !c.ativo) return { ok: false, erro: "Cupom inválido ou expirado" };
  if (c.primeira_compra && cpf && cpf.length === 11) {
    const { count } = await sb.from("orders").select("id", { count: "exact", head: true }).eq("cpf", cpf).in("status", PAGOS);
    if ((count ?? 0) > 0) return { ok: false, erro: "Esse cupom é só para a primeira compra" };
  }
  return { ok: true, codigo: c.codigo, pct: Number(c.pct) };
}

/** Aplica o % ao valor (arredondado a centavos). */
export const aplicarPct = (valor: number, pct: number) => Math.round(valor * (1 - pct / 100) * 100) / 100;
