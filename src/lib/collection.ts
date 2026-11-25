import { precoDaLinha } from "@/config/store";
import { brl } from "./format";

export const LEADS = () => ({
  todos: "Dez modelos, duas linhas. Todos com frete grátis pra qualquer lugar do Brasil.",
  casual: `Sete formatos em acetato, do preto clássico ao azul translúcido. Todos a ${brl(precoDaLinha("casual"))}.`,
  esportivo: `A linha Pulse: máscara de lente única em três cores, pra quem treina no sol. Todos a ${brl(precoDaLinha("esportivo"))}.`,
});
