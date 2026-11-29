import { COLECOES, precoDaLinha, STORE, valorPix } from "@/config/store";
import type { Product } from "@/data/products";

export const nomeCompleto = (p: Pick<Product, "nome" | "variante">) =>
  p.variante ? `${p.nome} ${p.variante}` : p.nome;

export const precoDe = (p: Pick<Product, "linha" | "precoOverride" | "colecao">) =>
  p.precoOverride ?? (p.colecao ? COLECOES[p.colecao].preco : precoDaLinha(p.linha));

/** Preço "de" (riscado), quando a coleção tem um. */
export const precoAntigo = (p: Pick<Product, "colecao" | "precoOverride">) =>
  p.colecao && !p.precoOverride ? COLECOES[p.colecao].precoDe : null;

export type CartLine = { slug: string; qtd: number };

export type Totais = {
  itens: { product: Product; qtd: number; unit: number; total: number }[];
  subtotal: number;
  frete: 0;
  totalCartao: number;
  totalPix: number;
};

/** Calcula totais a partir do catálogo (fonte da verdade no servidor). */
export function calcularTotais(lines: CartLine[], catalog: Product[]): Totais {
  const itens = lines
    .map((l) => {
      const product = catalog.find((p) => p.slug === l.slug && p.ativo);
      if (!product || l.qtd < 1) return null;
      const qtd = Math.min(Math.floor(l.qtd), 20);
      const unit = precoDe(product);
      return { product, qtd, unit, total: unit * qtd };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  const subtotal = itens.reduce((a, i) => a + i.total, 0);
  return { itens, subtotal, frete: 0, totalCartao: subtotal, totalPix: valorPix(subtotal) };
}

export const parcelasTexto = (total: number) =>
  STORE.parcelasMax > 1
    ? `ou ${STORE.parcelasMax}x de ${(total / STORE.parcelasMax).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} sem juros`
    : "";

/** Produto pronto para a UI (preço já resolvido pela config). */
export type ProductView = Product & { preco: number; precoAntigo: number | null; nomeCompleto: string };
export const toView = (p: Product): ProductView => ({ ...p, preco: precoDe(p), precoAntigo: precoAntigo(p), nomeCompleto: nomeCompleto(p) });
