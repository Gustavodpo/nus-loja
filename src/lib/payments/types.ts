/**
 * Camada de pagamento. O resto da loja só conhece esta interface;
 * trocar Asaas por outro gateway (Stripe, Pagar.me...) = escrever um novo
 * arquivo que implemente PaymentProvider e registrar em ./index.ts.
 */

export type Metodo = "pix" | "cartao";

export type Cliente = {
  nome: string;
  email: string;
  cpf: string; // só dígitos
  telefone: string; // só dígitos
  cep?: string; // só dígitos (obrigatório no cartão)
  numeroEndereco?: string;
};

/** Dados do cartão: trafegam direto para o gateway, nunca são salvos nem logados. */
export type Cartao = {
  nomeImpresso: string;
  numero: string;
  mesValidade: string; // "MM"
  anoValidade: string; // "AAAA"
  cvv: string;
};

export type ChargeInput = {
  orderId: string;
  descricao: string;
  valor: number; // total em reais
  metodo: Metodo;
  parcelas: number; // 1 para Pix
  cliente: Cliente;
  cartao?: Cartao;
  remoteIp?: string;
};

export type PaymentStatus = "pendente" | "pago" | "recusado" | "expirado" | "cancelado";

export type ChargeResult = {
  paymentId: string;
  status: PaymentStatus;
  pix?: { payload: string; qrPngBase64: string; expiraEm: string };
  /** Mensagem amigável quando recusado. */
  erro?: string;
};

export type WebhookEvent = {
  paymentId: string;
  orderId?: string;
  status: PaymentStatus;
};

export interface PaymentProvider {
  readonly nome: string;
  createCharge(input: ChargeInput): Promise<ChargeResult>;
  getStatus(paymentId: string): Promise<PaymentStatus>;
  /** Valida e interpreta um webhook. Retorna null se não for válido/relevante. */
  parseWebhook(req: Request): Promise<WebhookEvent | null>;
}
