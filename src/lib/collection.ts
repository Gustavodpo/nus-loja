import { COLECOES, type Colecao } from "@/config/store";
import { brl } from "./format";

export type ColecaoOuTodos = "todos" | Colecao;

const porPreco = (c: Colecao) => `De ${brl(COLECOES[c].precoDe)} por ${brl(COLECOES[c].preco)}, com frete grátis.`;

export const LEADS = (): Record<ColecaoOuTodos, string> => ({
  todos: "Três coleções, sete armações, doze cores. Todos com frete grátis pra qualquer lugar do Brasil.",
  solis: `${COLECOES.solis.resumo} ${porPreco("solis")}`,
  aurora: `${COLECOES.aurora.resumo} ${porPreco("aurora")}`,
  vanguard: `${COLECOES.vanguard.resumo} ${porPreco("vanguard")}`,
});
