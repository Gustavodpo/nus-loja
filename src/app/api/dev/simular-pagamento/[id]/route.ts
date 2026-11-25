import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { getOrder, marcarPago } from "@/lib/orders";

/** Só no modo mock: marca o Pix como pago, para testar o fluxo inteiro. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (env.paymentProvider !== "mock") return NextResponse.json({ erro: "indisponível" }, { status: 404 });
  const order = await getOrder((await params).id);
  if (!order) return NextResponse.json({ erro: "Pedido não encontrado" }, { status: 404 });
  await marcarPago(order);
  return NextResponse.json({ ok: true });
}
