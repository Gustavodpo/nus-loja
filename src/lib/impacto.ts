import "server-only";
import { ACOES_RESERVA, type Acao } from "@/data/impacto";
import { env, supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Bucket público do Supabase Storage com as capas e vídeos das ações. */
export const BUCKET_IMPACTO = "impacto";

/** Todas as ações, da mais nova para a mais antiga (inclui as ocultas). Usado no admin. */
export async function listarAcoes(): Promise<Acao[]> {
  if (!supabaseConfigurado()) return ACOES_RESERVA;
  const { data, error } = await supabaseAdmin()
    .from("impact_actions")
    .select("*")
    .order("mes", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Acao[];
}

/** Ações visíveis no site. Se o banco falhar, usa a lista do código. */
export async function acoesPublicadas(): Promise<Acao[]> {
  try {
    return (await listarAcoes()).filter((a) => a.publicado);
  } catch (e) {
    console.error("[impacto] não consegui ler o banco:", e instanceof Error ? e.message : e);
    return ACOES_RESERVA;
  }
}

/** Soma das vidas impactadas. Uma ação com "mais de" deixa o total como "mais de". */
export const totalImpacto = (acoes: Acao[]) => ({
  pessoas: acoes.reduce((s, a) => s + a.pessoas, 0),
  maisDe: acoes.some((a) => a.mais_de),
});

/** "2026-12" → "Dezembro de 2026". */
export function mesPorExtenso(mes: string): string {
  const [a, m] = mes.split("-").map(Number);
  const t = new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
  return t[0].toUpperCase() + t.slice(1);
}

/** Só aceita arquivos do próprio site ou do nosso Storage. */
export const arquivoValido = (url: string) =>
  /^\/impacto\/[\w.-]+$/.test(url) ||
  (!!env.supabaseUrl && url.startsWith(`${env.supabaseUrl}/storage/v1/object/public/${BUCKET_IMPACTO}/`));
