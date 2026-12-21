/**
 * Pontos de venda físicos (mostruários em lojas parceiras).
 *
 * Cada ponto tem o próprio estoque (as peças que estão lá no mostruário) e
 * as vendas dele não passam pela entrega: o cliente leva o óculos na hora.
 * Para abrir um ponto novo, acrescente aqui e cadastre o estoque dele em
 * /admin/estoque. O link de compra do ponto é /mostruario/<chave>.
 */
export const PONTOS = {
  quintal: {
    nome: "Quintal",
    /** Texto curto que aparece no checkout e no pedido. */
    retirada: "Retirada na hora no mostruário NUS da Quintal",
  },
} as const;

export type Ponto = keyof typeof PONTOS;

/** Locais de estoque: o central (envio pelos Correios) + cada ponto. */
export type Local = "central" | Ponto;
export const LOCAIS: Local[] = ["central", ...(Object.keys(PONTOS) as Ponto[])];
export const nomeLocal = (l: Local) => (l === "central" ? "Central (envio)" : `Mostruário ${PONTOS[l].nome}`);

export const ehPonto = (s: unknown): s is Ponto => typeof s === "string" && s in PONTOS;

/**
 * Canal do pedido:
 * - "site": compra no site, com entrega pelos Correios;
 * - "maos": venda em mãos registrada no admin, sai do estoque central, sem entrega;
 * - chave de um ponto: venda no mostruário, sai do estoque do ponto, sem entrega.
 */
export type Canal = "site" | "maos" | Ponto;
export const localDoCanal = (c: Canal): Local => (ehPonto(c) ? c : "central");
export const nomeCanal = (c: Canal) => (c === "site" ? "Site" : c === "maos" ? "Em mãos" : `Mostruário ${PONTOS[c].nome}`);
