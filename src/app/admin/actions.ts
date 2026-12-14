"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { normalizarCodigo } from "@/lib/cupons";
import { supabaseAdmin } from "@/lib/supabase/admin";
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

/** Cria (ou atualiza, se o código já existe) um cupom. Vale na hora. */
export async function salvarCupom(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const codigo = normalizarCodigo(String(form.get("codigo") ?? ""));
  const pct = Number(String(form.get("pct") ?? "").replace(",", "."));
  if (!/^[A-Z0-9_-]{3,30}$/.test(codigo)) redirect("/admin/cupons?erro=codigo");
  if (!(pct > 0 && pct <= 90)) redirect("/admin/cupons?erro=pct");
  const { error } = await supabaseAdmin().from("coupons").upsert({
    codigo, pct, ativo: true, primeira_compra: form.get("primeira_compra") === "on",
  });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/cupons");
  redirect("/admin/cupons?ok=" + codigo);
}

/** Liga/desliga um cupom. */
export async function alternarCupom(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const codigo = String(form.get("codigo"));
  const ativo = form.get("ativo") === "1";
  const { error } = await supabaseAdmin().from("coupons").update({ ativo }).eq("codigo", codigo);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/cupons");
}
