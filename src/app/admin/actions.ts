"use server";

import { revalidatePath } from "next/cache";
import { getOrder, updateOrder, type OrderStatus } from "@/lib/orders";
import { adminAtual } from "@/lib/supabase/server";

/** Atualiza status e código de rastreio de um pedido. */
export async function atualizarPedido(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const id = String(form.get("id"));
  const status = String(form.get("status")) as OrderStatus;
  const rastreio = String(form.get("rastreio") ?? "").trim().toUpperCase() || null;
  const o = await getOrder(id);
  if (!o) return;
  await updateOrder(id, {
    status,
    rastreio,
    ...(status === "enviado" && !o.shipped_at ? { shipped_at: new Date().toISOString() } : {}),
  });
  // PENDENTE: enviar e-mail/WhatsApp ao cliente com o rastreio quando status = enviado.
  revalidatePath("/admin");
}
