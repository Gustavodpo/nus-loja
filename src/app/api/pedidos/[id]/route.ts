import { NextResponse } from "next/server";
import { getOrder, marcarPago } from "@/lib/orders";
import { payments } from "@/lib/payments";

/**
 * GET /api/pedidos/[id] — status do pedido (a página do Pix consulta a cada 5s).
 * O id é um UUID (não adivinhável). Se o webhook ainda não chegou, consulta o gateway.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ erro: "Pedido não encontrado" }, { status: 404 });

  if (order.status === "aguardando_pagamento" && order.payment_id) {
    try {
      const st = await payments().getStatus(order.payment_id);
      if (st === "pago") {
        await marcarPago(order);
        return NextResponse.json({ status: "pago" });
      }
    } catch {
      /* ignora: o webhook resolve */
    }
  }
  return NextResponse.json({ status: order.status });
}
