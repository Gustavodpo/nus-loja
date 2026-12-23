import "server-only";
import { PRODUCTS } from "@/data/products";
import { supabaseConfigurado } from "@/lib/env";
import { LOCAIS, nomeLocal } from "@/config/pontos";
import { estoqueDetalhado, type EstoqueModelo } from "@/lib/estoque";
import { nomeCompleto } from "@/lib/pricing";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const PERIODOS = { "7": "7 dias", "30": "30 dias", "90": "90 dias", tudo: "Desde o início" } as const;
export type Periodo = keyof typeof PERIODOS;

export type LinhaPainel = {
  slug: string;
  nome: string;
  imagem: string;
  colecao?: string;
  /** Páginas do produto abertas (site + mostruário). */
  vistas: number;
  /** Pessoas diferentes que abriram a página. */
  pessoas: number;
  /** Cliques no card da vitrine. */
  cliques: number;
  /** Vezes que foi pra sacola. */
  sacola: number;
  /** Aberturas vindas do mostruário (NFC/QR). */
  mostruario: number;
  /** Unidades vendidas (pedido pago/enviado/entregue) no período. */
  vendidos: number;
  /** Unidades disponíveis agora, somando todos os locais. undefined = estoque não controlado. */
  estoque?: number;
  /** Ex.: "Central (envio): 2 · Mostruário Quintal: 1". */
  estoqueLocais?: string;
};

export type Painel = {
  linhas: LinhaPainel[];
  origens: { origem: string; scans: number; vistas: number; pessoas: number }[];
  totalScans: number;
  semBanco: boolean;
};

function estoqueDe(m?: EstoqueModelo): Pick<LinhaPainel, "estoque" | "estoqueLocais"> {
  if (!m) return {};
  const locais = LOCAIS.filter((l) => m[l].disponivel !== null);
  if (!locais.length) return {};
  return {
    estoque: locais.reduce((a, l) => a + (m[l].disponivel ?? 0), 0),
    estoqueLocais: locais.map((l) => `${nomeLocal(l)}: ${m[l].disponivel}`).join(" · "),
  };
}

type Ev = { slug: string | null; tipo: string; origem: string; total: number; pessoas: number };

export async function carregarPainel(periodo: Periodo): Promise<Painel> {
  const desde = periodo === "tudo" ? "2000-01-01T00:00:00Z" : new Date(Date.now() - Number(periodo) * 86_400_000).toISOString();
  let est: Record<string, EstoqueModelo> = {};
  try { est = await estoqueDetalhado(); } catch (e) { console.error("[painel] estoque:", e instanceof Error ? e.message : e); }
  let evs: Ev[] = [];
  const vendidos: Record<string, number> = {};
  const semBanco = !supabaseConfigurado();

  if (!semBanco) {
    const sb = supabaseAdmin();
    const [e, o] = await Promise.all([
      sb.rpc("painel_eventos", { desde }),
      sb.from("orders").select("itens:order_items(slug, qtd)").gte("created_at", desde).in("status", ["pago", "enviado", "entregue"]),
    ]);
    if (e.error) console.error("[painel] eventos:", e.error.message);
    if (o.error) console.error("[painel] pedidos:", o.error.message);
    evs = ((e.data ?? []) as Ev[]).map((x) => ({ ...x, total: Number(x.total), pessoas: Number(x.pessoas) }));
    for (const ped of (o.data ?? []) as { itens: { slug: string; qtd: number }[] }[])
      for (const i of ped.itens ?? []) vendidos[i.slug] = (vendidos[i.slug] ?? 0) + i.qtd;
  }

  const soma = (slug: string, f: (x: Ev) => boolean, campo: "total" | "pessoas" = "total") =>
    evs.filter((x) => x.slug === slug && f(x)).reduce((a, x) => a + x[campo], 0);
  const doMostruario = (x: Ev) => x.origem.startsWith("mostruario");

  const linhas = PRODUCTS.filter((p) => p.ativo).map<LinhaPainel>((p) => ({
    slug: p.slug,
    nome: nomeCompleto(p),
    imagem: p.imagem,
    colecao: p.colecao,
    vistas: soma(p.slug, (x) => x.tipo === "view"),
    // aproximação: pessoas somadas por origem (quem veio de 2 origens conta 2x)
    pessoas: soma(p.slug, (x) => x.tipo === "view", "pessoas"),
    cliques: soma(p.slug, (x) => x.tipo === "clique"),
    sacola: soma(p.slug, (x) => x.tipo === "sacola"),
    mostruario: soma(p.slug, (x) => doMostruario(x) && (x.tipo === "view" || x.tipo === "scan")),
    vendidos: vendidos[p.slug] ?? 0,
    ...estoqueDe(est[p.slug]),
  }));

  const porOrigem = new Map<string, { scans: number; vistas: number; pessoas: number }>();
  for (const x of evs) {
    if (x.origem === "site") continue;
    const cur = porOrigem.get(x.origem) ?? { scans: 0, vistas: 0, pessoas: 0 };
    if (x.tipo === "scan") { cur.scans += x.total; cur.pessoas += x.pessoas; }
    if (x.tipo === "view") cur.vistas += x.total;
    porOrigem.set(x.origem, cur);
  }
  const origens = [...porOrigem].map(([origem, v]) => ({ origem, ...v })).sort((a, b) => b.scans - a.scans);

  return { linhas, origens, totalScans: origens.reduce((a, o) => a + o.scans, 0), semBanco };
}
