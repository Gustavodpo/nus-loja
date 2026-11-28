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

/**
 * Produto oculto para testar pagamento real com valor mínimo.
 * Só existe quando a variável PRODUTO_TESTE=1 está ligada na Netlify; nunca
 * aparece na vitrine, só pelo link /produto/teste-pagamento.
 * O Asaas exige cobrança mínima de R$ 5,00.
 */
export const PRODUTO_TESTE: Product = {
  slug: "teste-pagamento",
  nome: "Teste de pagamento",
  linha: "casual",
  formato: "Teste",
  armacao: "Teste",
  lente: "Teste",
  descricao: "Produto interno para testar o pagamento. Não é enviado.",
  imagem: "/produtos/01-hexa.jpg",
  cor: "#121212",
  precoOverride: 5,
  ativo: true,
  ordem: 999,
};

export const produtoTesteAtivo = () => process.env.PRODUTO_TESTE === "1";

/** Produtos que podem ser comprados: os da vitrine + o de teste, se ligado. */
export async function getProductsCompra(): Promise<Product[]> {
  const base = await getProducts();
  return produtoTesteAtivo() ? [...base, PRODUTO_TESTE] : base;
}
