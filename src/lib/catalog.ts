import "server-only";
import { PRODUCTS, type Product } from "@/data/products";
import { supabaseConfigurado } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Row = {
  slug: string; nome: string; variante: string | null; linha: Product["linha"];
  formato: string; armacao: string; lente: string; descricao: string;
  imagem: string; imagem_alt: string | null; cor: string; cor2: string | null;
  preco_override: number | null; protecao_uv: string | null; medidas: string | null;
  ativo: boolean; ordem: number;
};

const fromRow = (r: Row): Product => ({
  slug: r.slug, nome: r.nome, variante: r.variante ?? undefined, linha: r.linha,
  formato: r.formato, armacao: r.armacao, lente: r.lente, descricao: r.descricao,
  imagem: r.imagem, imagemAlt: r.imagem_alt ?? undefined, cor: r.cor, cor2: r.cor2 ?? undefined,
  precoOverride: r.preco_override === null ? null : Number(r.preco_override),
  protecaoUV: r.protecao_uv, medidas: r.medidas, ativo: r.ativo, ordem: r.ordem,
});

/**
 * Lista os produtos ativos. Fonte: tabela `products` no Supabase se
 * configurado; senão o seed local em src/data/products.ts.
 */
export async function getProducts(): Promise<Product[]> {
  if (!supabaseConfigurado()) return PRODUCTS.filter((p) => p.ativo);
  const { data, error } = await supabaseAdmin()
    .from("products")
    .select("*")
    .eq("ativo", true)
    .order("ordem");
  if (error) {
    console.error("[catalog] erro no Supabase, usando seed local:", error.message);
    return PRODUCTS.filter((p) => p.ativo);
  }
  return (data as Row[]).map(fromRow);
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}
