import { NextResponse } from "next/server";
import { findOrderByPayment, getOrder, marcarPago, updateOrder } from "@/lib/orders";
import { AsaasProvider } from "@/lib/payments/asaas";

/**
 * POST /api/webhooks/asaas
 * Configure no painel Asaas (Integrações > Webhooks) com:
 *  - URL: https://SEU-DOMINIO/api/webhooks/asaas
 *  - Token de autenticação: o mesmo valor de ASAAS_WEBHOOK_TOKEN
 *  - Eventos: PAYMENT_CONFIRMED, PAYMENT_RECEIVED, PAYMENT_OVERDUE, PAYMENT_REFUNDED
 */
export async function POST(req: Request) {
  const ev = await new AsaasProvider().parseWebhook(req);
  if (!ev) return NextResponse.json({ ok: false }, { status: 401 });

  const order =
    (ev.orderId ? await getOrder(ev.orderId) : null) ?? (await findOrderByPayment(ev.paymentId));
  if (!order) return NextResponse.json({ ok: true, ignorado: true }); // 200 pra fila não travar

  if (ev.status === "pago") await marcarPago(order);
  else if (ev.status === "expirado" && order.status === "aguardando_pagamento")
    await updateOrder(order.id, { status: "expirado" });
  else if (ev.status === "cancelado") await updateOrder(order.id, { status: "cancelado" });

  return NextResponse.json({ ok: true });
}
