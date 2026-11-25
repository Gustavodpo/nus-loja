import { env } from "@/lib/env";
import type {
  ChargeInput, ChargeResult, PaymentProvider, PaymentStatus, WebhookEvent,
} from "./types";

/**
 * Integração Asaas (API v3).
 * Docs: https://docs.asaas.com
 * - Sandbox: https://api-sandbox.asaas.com/v3  (contas de teste em sandbox.asaas.com)
 * - Produção: https://api.asaas.com/v3
 * Autenticação: header `access_token` com a chave da conta.
 * Webhook: configure no painel Asaas apontando para /api/webhooks/asaas e
 * com o mesmo "token de autenticação" de ASAAS_WEBHOOK_TOKEN.
 */
const BASE = {
  sandbox: "https://api-sandbox.asaas.com/v3",
  production: "https://api.asaas.com/v3",
};

type AsaasError = { errors?: { code: string; description: string }[] };

function mapStatus(s: string): PaymentStatus {
  switch (s) {
    case "RECEIVED":
    case "CONFIRMED":
    case "RECEIVED_IN_CASH":
      return "pago";
    case "OVERDUE":
      return "expirado";
    case "REFUNDED":
    case "REFUND_REQUESTED":
    case "CHARGEBACK_REQUESTED":
    case "CHARGEBACK_DISPUTE":
    case "DELETED":
      return "cancelado";
    default:
      return "pendente"; // PENDING, AWAITING_RISK_ANALYSIS...
  }
}

export class AsaasProvider implements PaymentProvider {
  readonly nome = "asaas";
  private base = BASE[env.asaasEnv];

  private async call<T>(path: string, init?: RequestInit): Promise<T> {
    if (!env.asaasApiKey) throw new Error("ASAAS_API_KEY não configurada");
    const res = await fetch(this.base + path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "nus-loja",
        access_token: env.asaasApiKey,
        ...init?.headers,
      },
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as T & AsaasError;
    if (!res.ok) {
      const msg = body.errors?.map((e) => e.description).join("; ") || `HTTP ${res.status}`;
      throw new AsaasApiError(msg, res.status);
    }
    return body;
  }

  /** Reaproveita o cliente pelo CPF, ou cria um novo. */
  private async customerId(c: ChargeInput["cliente"]): Promise<string> {
    const found = await this.call<{ data: { id: string }[] }>(
      `/customers?cpfCnpj=${c.cpf}&limit=1`,
    );
    if (found.data[0]) return found.data[0].id;
    const created = await this.call<{ id: string }>("/customers", {
      method: "POST",
      body: JSON.stringify({
        name: c.nome, cpfCnpj: c.cpf, email: c.email, mobilePhone: c.telefone,
        postalCode: c.cep, addressNumber: c.numeroEndereco,
        notificationDisabled: true, // a NUS manda as próprias notificações
      }),
    });
    return created.id;
  }

  async createCharge(input: ChargeInput): Promise<ChargeResult> {
    const customer = await this.customerId(input.cliente);
    const hoje = new Date().toISOString().slice(0, 10);

    const base = {
      customer,
      dueDate: hoje,
      description: input.descricao,
      externalReference: input.orderId,
    };

    if (input.metodo === "pix") {
      const pay = await this.call<{ id: string; status: string }>("/payments", {
        method: "POST",
        body: JSON.stringify({ ...base, billingType: "PIX", value: input.valor }),
      });
      const qr = await this.call<{ encodedImage: string; payload: string; expirationDate: string }>(
        `/payments/${pay.id}/pixQrCode`,
      );
      return {
        paymentId: pay.id,
        status: mapStatus(pay.status),
        pix: { payload: qr.payload, qrPngBase64: qr.encodedImage, expiraEm: qr.expirationDate },
      };
    }

    // Cartão de crédito
    const c = input.cartao!;
    const valor =
      input.parcelas > 1
        ? { installmentCount: input.parcelas, totalValue: input.valor }
        : { value: input.valor };
    try {
      const pay = await this.call<{ id: string; status: string }>("/payments", {
        method: "POST",
        body: JSON.stringify({
          ...base,
          ...valor,
          billingType: "CREDIT_CARD",
          creditCard: {
            holderName: c.nomeImpresso, number: c.numero,
            expiryMonth: c.mesValidade, expiryYear: c.anoValidade, ccv: c.cvv,
          },
          creditCardHolderInfo: {
            name: input.cliente.nome, email: input.cliente.email, cpfCnpj: input.cliente.cpf,
            postalCode: input.cliente.cep, addressNumber: input.cliente.numeroEndereco,
            mobilePhone: input.cliente.telefone,
          },
          remoteIp: input.remoteIp ?? "0.0.0.0",
        }),
      });
      const status = mapStatus(pay.status);
      return { paymentId: pay.id, status };
    } catch (e) {
      if (e instanceof AsaasApiError && e.status === 400) {
        return { paymentId: "", status: "recusado", erro: e.message };
      }
      throw e;
    }
  }

  async getStatus(paymentId: string): Promise<PaymentStatus> {
    const p = await this.call<{ status: string }>(`/payments/${paymentId}`);
    return mapStatus(p.status);
  }

  async parseWebhook(req: Request): Promise<WebhookEvent | null> {
    const token = req.headers.get("asaas-access-token");
    if (!env.asaasWebhookToken || token !== env.asaasWebhookToken) return null;
    const body = (await req.json()) as {
      event?: string;
      payment?: { id: string; status: string; externalReference?: string };
    };
    if (!body.payment) return null;
    return {
      paymentId: body.payment.id,
      orderId: body.payment.externalReference,
      status: mapStatus(body.payment.status),
    };
  }
}

export class AsaasApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}
