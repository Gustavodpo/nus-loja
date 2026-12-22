/**
 * Configuração comercial da loja NUS.
 *
 * Tudo que o time ainda está decidindo (preço, parcelas, desconto no Pix)
 * fica aqui, num lugar só. Mudar um valor aqui muda o site inteiro e o
 * valor cobrado no checkout (o servidor recalcula sempre a partir daqui).
 */

export type Linha = "casual" | "esportivo";
export type Colecao = "solis" | "aurora" | "vanguard" | "noir";

/** Coleções: preço "por" (cobrado) e "de" (riscado). Em até 3x sem juros. */
export const COLECOES: Record<Colecao, { nome: string; preco: number; precoDe: number; linha: Linha; resumo: string }> = {
  solis: { nome: "Solis", preco: 139.90, precoDe: 179.99, linha: "casual", resumo: "Oval, gatinho e borboleta em acetato e metal. Leves, femininos e cheios de cor." },
  aurora: { nome: "Aurora", preco: 139.90, precoDe: 199.99, linha: "casual", resumo: "Hexagonal, quadrado, retangular e redondo. Clássicos que valem o dia todo." },
  vanguard: { nome: "Vanguard", preco: 159.90, precoDe: 229.99, linha: "esportivo", resumo: "Máscara e meio aro esportivos pra pedalar, correr e treinar no sol." },
  noir: { nome: "Noir", preco: 139.90, precoDe: 199.99, linha: "casual", resumo: "Os diferentes. Modelos de presença forte, que fogem do comum." },
};

export const STORE = {
  nome: "NUS",

  /**
   * Modo de preço:
   * - "por-linha": casual e esportivo com preços diferentes (precos.casual / precos.esportivo)
   * - "unico": todos os modelos custam precoUnico
   * PENDENTE: decisão do time (R$129/R$149 ou R$129 único).
   */
  modoPreco: "por-linha" as "por-linha" | "unico",
  precos: { casual: 129, esportivo: 149 } satisfies Record<Linha, number>,
  precoUnico: 129,

  /** PENDENTE: número máximo de parcelas sem juros no cartão. */
  parcelasMax: 3,

  /**
   * PENDENTE: desconto no Pix, em % (0 = sem desconto).
   * Ex.: 5 => Pix sai 5% mais barato que o cartão.
   */
  descontoPixPct: 0,

  /** Minutos até o Pix expirar (mostrado na página do pedido). */
  pixExpiraMin: 30,

  /** Dias que um modelo novo fica com a etiqueta "Acabou de chegar" (ver chegouEm em products.ts). */
  novidadeDias: 30,

  /** Dias para troca/devolução (CDC exige no mínimo 7 em compra online). */
  diasTroca: 7,

  /** Prazo máximo de entrega, em dias (texto do site). */
  prazoEntregaDias: 15,

  /** Origem do envio (texto). */
  origemEnvio: "Goiás",

  /** PENDENTE: CNPJ e contato para rodapé. */
  cnpj: "a definir",
  /** Lentes (comum a todos os modelos, texto do Gusta 30/11). */
  lentes: {
    material: "Policarbonato",
    protecao: "UV400 (bloqueia até 100% dos raios UVA e UVB)",
    texto:
      "Lentes produzidas em policarbonato de alta qualidade, material que proporciona leveza, durabilidade e excelente resistência a impactos. Possuem proteção UV400, que bloqueia até 100% dos raios ultravioleta UVA e UVB, garantindo maior segurança, conforto visual e proteção para os olhos durante a exposição ao sol. Ideais para o uso diário, combinando qualidade, tecnologia e conforto.",
  },
  /** Frase-assinatura da marca. */
  assinatura: "Seja luz. Seja entrega. Seja NUS!",
  /**
   * WhatsApp do suporte (só dígitos, com 55 + DDD). Provisório.
   * Pode ser trocado sem mexer no código pela variável NEXT_PUBLIC_WHATSAPP na Netlify.
   */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP || "5564992378836").replace(/\D/g, ""),
  /** Mensagem que já vem escrita quando o cliente abre o WhatsApp. */
  whatsappMensagem: "Oi, NUS! Vim pelo site e queria tirar uma dúvida.",
  instagram: "sejanus",
  email: "", // ex.: "contato@nus.com.br"
} as const;

export function precoDaLinha(linha: Linha): number {
  return STORE.modoPreco === "unico" ? STORE.precoUnico : STORE.precos[linha];
}

/** Valor do Pix aplicando o desconto configurado (arredondado a centavos). */
export function valorPix(total: number): number {
  return Math.round(total * (1 - STORE.descontoPixPct / 100) * 100) / 100;
}
