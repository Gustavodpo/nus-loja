import QRCode from "qrcode";
import { STORE } from "@/config/store";
import type { ChargeInput, ChargeResult, PaymentProvider, PaymentStatus } from "./types";

/**
 * Gateway simulado, para desenvolver sem conta no Asaas.
 * - Pix: gera QR de mentira; pague em /pedido/[id] pelo botão "Simular pagamento".
 * - Cartão: aprova sempre, exceto número terminado em 0000 (recusa).
 */
export class MockProvider implements PaymentProvider {
  readonly nome = "mock";

  async createCharge(input: ChargeInput): Promise<ChargeResult> {
    const paymentId = "mock_" + crypto.randomUUID();
    if (input.metodo === "cartao") {
      const recusado = input.cartao?.numero.endsWith("0000");
      return recusado
        ? { paymentId, status: "recusado", erro: "Cartão recusado (simulação: final 0000)." }
        : { paymentId, status: "pago" };
    }
    const payload = `00020126580014BR.GOV.BCB.PIX0136SIMULACAO-NUS-${input.orderId.slice(0, 8)}5204000053039865406${input.valor.toFixed(2)}5802BR5903NUS6007GOIANIA6304ABCD`;
    const qrPngBase64 = (await QRCode.toDataURL(payload, { margin: 1, width: 440 })).split(",")[1];
    const expiraEm = new Date(Date.now() + STORE.pixExpiraMin * 60_000).toISOString();
    return { paymentId, status: "pendente", pix: { payload, qrPngBase64, expiraEm } };
  }

  async getStatus(): Promise<PaymentStatus> {
    return "pendente";
  }

  async parseWebhook(): Promise<null> {
    return null;
  }
}
