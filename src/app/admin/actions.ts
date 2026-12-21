"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PRODUCTS } from "@/data/products";
import { LOCAIS, ehPonto, localDoCanal, type Canal, type Local } from "@/config/pontos";
import { aplicarPct, normalizarCodigo, validarCupom } from "@/lib/cupons";
import { estoqueAtual, salvarContagens } from "@/lib/estoque";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createOrder, getOrder, updateOrder, type Metodo, type OrderStatus } from "@/lib/orders";
import { nomeCompleto, precoDe } from "@/lib/pricing";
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

/**
 * Salva a contagem do estoque. Cada campo é "q:<slug>:<local>" e o valor
 * digitado é o que existe FISICAMENTE agora; só os campos alterados são
 * gravados (com a data de agora como nova base da contagem).
 * Campo vazio num modelo sem controle = continua sem controle.
 */
export async function salvarEstoque(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const agora = new Date().toISOString();
  const slugs = new Set(PRODUCTS.map((p) => p.slug));
  const linhas: { slug: string; local: Local; qtd: number; contado_em: string }[] = [];
  for (const [k, v] of form.entries()) {
    const m = /^q:([a-z0-9-]+):([a-z0-9-]+)$/.exec(k);
    if (!m || !slugs.has(m[1]) || !LOCAIS.includes(m[2] as Local)) continue;
    const novo = String(v).trim();
    const antes = String(form.get(`o:${m[1]}:${m[2]}`) ?? "").trim();
    if (novo === antes || novo === "") continue;
    const qtd = Number(novo);
    if (!Number.isInteger(qtd) || qtd < 0 || qtd > 999) redirect("/admin/estoque?erro=qtd");
    linhas.push({ slug: m[1], local: m[2] as Local, qtd, contado_em: agora });
  }
  if (linhas.length) await salvarContagens(linhas);
  revalidatePath("/", "layout");
  redirect(`/admin/estoque?ok=${linhas.length}`);
}

/**
 * Registra uma venda presencial (mostruário ou em mãos): já recebida e
 * entregue, sem frete. Baixa o estoque do local e conta nas vendas.
 */
export async function registrarVenda(form: FormData) {
  if (!(await adminAtual())) throw new Error("Não autorizado");
  const canalBruto = String(form.get("canal") ?? "");
  const canal: Canal | null = canalBruto === "maos" ? "maos" : ehPonto(canalBruto) ? canalBruto : null;
  const slug = String(form.get("slug") ?? "");
  const qtd = Math.floor(Number(form.get("qtd") ?? 1));
  const metodo = String(form.get("metodo") ?? "") as Metodo;
  const cupomTxt = String(form.get("cupom") ?? "").trim();
  const nome = String(form.get("nome") ?? "").trim() || "Cliente no balcão";
  const telefone = String(form.get("telefone") ?? "").replace(/\D/g, "");
  const volta = (erro: string) => redirect(`/admin/venda?erro=${erro}&canal=${canalBruto}`);

  if (!canal) volta("canal");
  if (!["pix", "dinheiro", "maquininha"].includes(metodo)) volta("metodo");
  if (!(qtd >= 1 && qtd <= 20)) volta("qtd");
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) volta("modelo");

  // Estoque do local: se o modelo é controlado lá, não deixa vender além do que tem.
  const est = await estoqueAtual(localDoCanal(canal!));
  if (slug in est && qtd > est[slug]) volta("estoque");
  if (ehPonto(canal) && !(slug in est)) volta("fora");

  let cupom: { codigo: string; pct: number } | null = null;
  if (cupomTxt) {
    const r = await validarCupom(cupomTxt);
    if (!r.ok) volta("cupom");
    else cupom = { codigo: r.codigo, pct: r.pct };
  }
  const unit = precoDe(p!);
  const subtotal = Math.round(unit * qtd * 100) / 100;
  const total = cupom ? aplicarPct(subtotal, cupom.pct) : subtotal;
  const agora = new Date().toISOString();

  const o = await createOrder({
    status: "entregue", paid_at: agora, shipped_at: agora,
    metodo, canal: canal!, parcelas: 1,
    subtotal, desconto: Math.round((subtotal - total) * 100) / 100, total,
    cupom: cupom?.codigo ?? null,
    nome, email: "", telefone, cpf: "", endereco: null,
    itens: [{ slug, nome: nomeCompleto(p!), qtd, preco_unit: unit }],
  });
  revalidatePath("/", "layout");
  redirect(`/admin/venda?ok=${o.numero}&canal=${canal}`);
}
