import "server-only";
import { PRODUCTS, type Product } from "@/data/products";
import { estoqueAtual } from "@/lib/estoque";
import { STORE } from "@/config/store";
import type { Ponto } from "@/config/pontos";

const ehNovidade = (p: Product) =>
  !!p.chegouEm && Date.now() - Date.parse(p.chegouEm) < STORE.novidadeDias * 86_400_000;

/**
 * Lista os produtos ativos. Fonte: o catálogo em src/data/products.ts
 * (nomes, coleções, preços e fotos ficam versionados no código).
 */
export async function getProducts(): Promise<Product[]> {
  return comEstoque(await estoqueAtual());
}

/**
 * Modelos à venda num mostruário: só os que têm peça contada lá
 * (estoque = o que sobra no mostruário). Os da vitrine que estão inativos
 * também valem se estiverem fisicamente no ponto.
 */
export async function getProductsPonto(ponto: Ponto): Promise<Product[]> {
  const est = await estoqueAtual(ponto);
  return PRODUCTS.filter((p) => p.slug in est)
    .sort((x, y) => x.ordem - y.ordem)
    .map((p) => ({ ...p, ativo: true, novidade: ehNovidade(p), estoque: est[p.slug] }));
}

function comEstoque(est: Record<string, number>): Product[] {
  return PRODUCTS.filter((p) => p.ativo)
    .sort((x, y) => x.ordem - y.ordem)
    .map((p) => ({ ...p, novidade: ehNovidade(p), ...(p.slug in est ? { estoque: est[p.slug] } : {}) }));
}

/**
 * Modelos da última leva (os com a data de chegouEm mais recente).
 * Usado na página /novidades e no botão da campanha; continua funcionando
 * depois que a etiqueta "Acabou de chegar" sai, até subir a próxima leva.
 */
export function ultimaLeva<T extends Pick<Product, "chegouEm">>(items: T[]): T[] {
  const ultima = items.reduce((m, p) => (p.chegouEm && p.chegouEm > m ? p.chegouEm : m), "");
  return ultima ? items.filter((p) => p.chegouEm === ultima) : [];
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
