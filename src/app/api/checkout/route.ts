import { NextResponse } from "next/server";
import { z } from "zod";
import { STORE } from "@/config/store";
import { ehPonto } from "@/config/pontos";
import { getProductsCompra, getProductsPonto } from "@/lib/catalog";
import { aplicarPct, validarCupom } from "@/lib/cupons";
import { onlyDigits } from "@/lib/format";
import { codigoPedido, createOrder, marcarPago, updateOrder } from "@/lib/orders";
import { payments } from "@/lib/payments";
import { calcularTotais, nomeCompleto } from "@/lib/pricing";

/**
 * POST /api/checkout
 * Recebe sacola + dados do cliente, recalcula o valor no servidor,
 * cria o pedido e a cobrança no gateway.
 */
const cpfValido = (cpf: string) => {
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  const d = cpf.split("").map(Number);
  const dv = (n: number) => {
    const s = d.slice(0, n).reduce((a, x, i) => a + x * (n + 1 - i), 0);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === d[9] && dv(10) === d[10];
};

const schema = z.object({
  itens: z.array(z.object({ slug: z.string(), qtd: z.number().int().min(1).max(20) })).min(1),
  cliente: z.object({
    nome: z.string().trim().min(5, "Informe nome e sobrenome"),
    email: z.string().trim().email("E-mail inválido"),
    telefone: z.string().transform(onlyDigits).refine((s) => s.length >= 10 && s.length <= 11, "WhatsApp inválido"),
    cpf: z.string().transform(onlyDigits).refine(cpfValido, "CPF inválido"),
  }),
  /** Chave do mostruário quando o cliente compra lá e leva na hora (sem entrega). */
  retirada: z.string().refine(ehPonto, "Mostruário inválido").optional(),
  endereco: z.object({
    cep: z.string().transform(onlyDigits).refine((s) => s.length === 8, "CEP inválido"),
    rua: z.string().trim().min(2, "Informe o endereço"),
    numero: z.string().trim().min(1, "Informe o número"),
    complemento: z.string().trim().optional(),
    bairro: z.string().trim().min(1, "Informe o bairro"),
    cidade: z.string().trim().min(2, "Informe a cidade"),
    uf: z.string().trim().length(2, "UF inválida").transform((s) => s.toUpperCase()),
  }).optional(),
  /** CEP e número do titular: a Asaas exige no cartão, mesmo sem entrega. */
  cobranca: z.object({
    cep: z.string().transform(onlyDigits).refine((s) => s.length === 8, "CEP do titular do cartão inválido"),
    numero: z.string().trim().min(1, "Informe o número do endereço do titular"),
  }).optional(),
  metodo: z.enum(["pix", "cartao"]),
  parcelas: z.number().int().min(1).max(12).default(1),
  cupom: z.string().trim().max(40).optional(),
  cartao: z
    .object({
      nomeImpresso: z.string().trim().min(3),
      numero: z.string().transform(onlyDigits).refine((s) => s.length >= 13 && s.length <= 19, "Número do cartão inválido"),
      validade: z.string().regex(/^\d{2}\/\d{2}$/, "Validade no formato MM/AA"),
      cvv: z.string().regex(/^\d{3,4}$/, "CVV inválido"),
    })
    .optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ erro: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 400 });
  }
  const d = parsed.data;
  const ponto = d.retirada && ehPonto(d.retirada) ? d.retirada : null;
  if (!ponto && !d.endereco) {
    return NextResponse.json({ erro: "Informe o endereço de entrega" }, { status: 400 });
  }
  if (ponto && d.metodo === "cartao" && !d.cobranca) {
    return NextResponse.json({ erro: "Informe CEP e número do endereço do titular do cartão" }, { status: 400 });
  }
  if (d.metodo === "cartao" && !d.cartao) {
    return NextResponse.json({ erro: "Preencha os dados do cartão" }, { status: 400 });
  }

  // Mostruário: só vale o que está fisicamente lá (estoque do ponto).
  const totais = calcularTotais(d.itens, ponto ? await getProductsPonto(ponto) : await getProductsCompra());
  if (!totais.itens.length) return NextResponse.json({ erro: "Sacola vazia" }, { status: 400 });
  const semEstoque = totais.itens.find((i) => i.product.estoque !== undefined && i.qtd > i.product.estoque);
  if (semEstoque) {
    const n = semEstoque.product.estoque ?? 0;
    if (ponto) {
      return NextResponse.json(
        { erro: `${nomeCompleto(semEstoque.product)} não está mais disponível neste mostruário. Peça ajuda ao vendedor.` },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { erro: n > 0 ? `${nomeCompleto(semEstoque.product)}: só ${n === 1 ? "temos 1 unidade" : `temos ${n} unidades`}. Ajuste a quantidade na sacola.` : `${nomeCompleto(semEstoque.product)} volta em breve. Tire da sacola pra continuar.` },
      { status: 409 },
    );
  }

  const parcelas = d.metodo === "cartao" ? Math.min(d.parcelas, STORE.parcelasMax) : 1;
  const base = d.metodo === "pix" ? totais.totalPix : totais.totalCartao;

  // Cupom: sempre revalidado aqui (o valor que vem do navegador não vale nada).
  let cupom: { codigo: string; pct: number } | null = null;
  if (d.cupom) {
    const r = await validarCupom(d.cupom, d.cliente.cpf);
    if (!r.ok) return NextResponse.json({ erro: `Cupom ${d.cupom.toUpperCase()}: ${r.erro}`, cupomInvalido: true }, { status: 400 });
    cupom = { codigo: r.codigo, pct: r.pct };
  }
  const total = cupom ? aplicarPct(base, cupom.pct) : base;

  const order = await createOrder({
    metodo: d.metodo,
    canal: ponto ?? "site",
    parcelas,
    subtotal: totais.subtotal,
    desconto: Math.round((totais.subtotal - total) * 100) / 100,
    total,
    cupom: cupom?.codigo ?? null,
    nome: d.cliente.nome,
    email: d.cliente.email,
    telefone: d.cliente.telefone,
    cpf: d.cliente.cpf,
    endereco: ponto ? null : d.endereco!,
    itens: totais.itens.map((i) => ({
      slug: i.product.slug, nome: nomeCompleto(i.product), qtd: i.qtd, preco_unit: i.unit,
    })),
  });

  const provider = payments();
  try {
    const [mm, aa] = d.cartao?.validade.split("/") ?? [];
    const charge = await provider.createCharge({
      orderId: order.id,
      descricao: `Pedido ${codigoPedido(order.numero)} - NUS`,
      valor: total,
      metodo: d.metodo,
      parcelas,
      cliente: {
        nome: d.cliente.nome, email: d.cliente.email, cpf: d.cliente.cpf,
        telefone: d.cliente.telefone, cep: d.endereco?.cep ?? d.cobranca?.cep, numeroEndereco: d.endereco?.numero ?? d.cobranca?.numero,
      },
      cartao: d.cartao && {
        nomeImpresso: d.cartao.nomeImpresso, numero: d.cartao.numero,
        mesValidade: mm, anoValidade: "20" + aa, cvv: d.cartao.cvv,
      },
      remoteIp: req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? undefined,
    });

    await updateOrder(order.id, {
      payment_provider: provider.nome,
      payment_id: charge.paymentId || null,
      pix_payload: charge.pix?.payload ?? null,
      pix_qr: charge.pix?.qrPngBase64 ?? null,
      pix_expira_em: charge.pix?.expiraEm ?? null,
      ...(charge.status === "recusado" ? { status: "recusado" as const } : {}),
    });
    if (charge.status === "pago") await marcarPago(order);

    if (charge.status === "recusado") {
      return NextResponse.json({ erro: charge.erro ?? "Pagamento recusado", pedido: order.id }, { status: 402 });
    }
    return NextResponse.json({ pedido: order.id });
  } catch (e) {
    console.error("[checkout] erro no gateway:", e instanceof Error ? e.message : e);
    await updateOrder(order.id, { status: "cancelado" });
    return NextResponse.json({ erro: "Não foi possível gerar o pagamento. Tente de novo em instantes." }, { status: 502 });
  }
}
