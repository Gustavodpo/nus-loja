import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, Sun } from "@/components/icons";
import { CopyPix, OrderPoller, PixTimer, SimularPagamento } from "@/components/OrderStatus";
import { PONTOS, ehPonto } from "@/config/pontos";
import { env } from "@/lib/env";
import { brl } from "@/lib/format";
import { codigoPedido, getOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Seu pedido", robots: { index: false } };

export default async function PedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await getOrder(id);
  if (!o) notFound();

  const pago = ["pago", "enviado", "entregue"].includes(o.status);
  const falhou = ["cancelado", "recusado", "expirado"].includes(o.status);
  const aguardandoPix = o.status === "aguardando_pagamento" && o.metodo === "pix" && o.pix_payload;

  const ponto = ehPonto(o.canal) ? o.canal : null;
  const steps = ponto ? [
    { t: "Pedido recebido", s: new Date(o.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }), on: true },
    { t: "Pagamento aprovado", s: pago ? "Confirmado" : o.metodo === "pix" ? "Assim que o Pix cair" : "Em análise", on: pago },
    { t: `Retirado na ${PONTOS[ponto].nome}`, s: "Bom sol!", on: pago },
  ] : [
    { t: "Pedido recebido", s: new Date(o.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }), on: true },
    { t: "Pagamento aprovado", s: pago ? "Confirmado" : o.metodo === "pix" ? "Assim que o Pix cair" : "Em análise", on: pago },
    { t: "Postado nos Correios", s: o.rastreio ? `Rastreio: ${o.rastreio}` : "Você recebe o código de rastreio", on: o.status === "enviado" || o.status === "entregue" },
    { t: "Entregue", s: "Bom sol!", on: o.status === "entregue" },
  ];

  const titulo = falhou ? "Não deu certo" : pago ? "Pedido confirmado" : "Quase lá";
  const texto = falhou
    ? o.status === "recusado"
      ? "O cartão foi recusado. Você pode tentar de novo com outro cartão ou pagar com Pix."
      : o.status === "expirado"
        ? "O Pix expirou antes do pagamento. É só fazer o pedido de novo."
        : "Esse pedido foi cancelado. Se precisar de ajuda, fale com a gente."
    : pago && ponto
      ? `Pagamento de ${brl(o.total)} aprovado. Mostre esta tela ao vendedor da ${PONTOS[ponto].nome} e leve o seu óculos.`
      : pago
      ? `Recebemos o pagamento de ${brl(o.total)}. Avisamos por e-mail quando o seu óculos for postado.`
      : `Pague o Pix de ${brl(o.total)} e o pedido é confirmado na hora.`;

  return (
    <main className="view wrap done">
      <OrderPoller id={o.id} status={o.status} />
      <div>
        <span className="eyebrow">Pedido #{codigoPedido(o.numero)}</span>
        <h1 className="display">
          {titulo}
          {!falhou && <Sun style={{ width: ".55em", color: "var(--sun-deep)", marginLeft: ".08em" }} />}
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 17, maxWidth: "42ch", margin: "0 0 30px" }}>{texto}</p>
        {!falhou && (
          <ol className="track">
            {steps.map((s) => (
              <li key={s.t} className={s.on ? "on" : ""}>
                <span className="dot">{s.on && <Icon name="check" style={{ width: 14, height: 14, stroke: "var(--ink)", fill: "none", strokeWidth: 2.4 }} />}</span>
                <div><b>{s.t}</b><span>{s.s}</span></div>
              </li>
            ))}
          </ol>
        )}
        <div style={{ display: "grid", gap: 8, margin: "10px 0 24px", fontSize: 14 }}>
          {o.itens.map((i) => (
            <div key={i.slug} className="sum-row"><span>{i.qtd}× {i.nome}</span><span className="price">{brl(i.preco_unit * i.qtd)}</span></div>
          ))}
          {Number(o.desconto) > 0 && (
            <div className="sum-row"><span>{o.cupom ? `Cupom ${o.cupom}` : "Desconto"}</span><span className="ok">−{brl(Number(o.desconto))}</span></div>
          )}
          <div className="sum-row total"><span>Total</span><span className="price">{brl(o.total)}</span></div>
        </div>
        <Link href={ponto ? `/mostruario/${ponto}` : falhou ? "/checkout" : "/colecao"} className="link-arrow">
          {falhou ? "Tentar de novo" : "Continuar comprando"} <Icon name="arrow" />
        </Link>
      </div>

      {aguardandoPix && (
        <div className="pix">
          <span className="eyebrow">Pague com Pix</span>
          {o.pix_qr && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="qr" src={`data:image/png;base64,${o.pix_qr}`} alt="QR code do Pix" />
          )}
          {o.pix_expira_em && (
            <div>
              <PixTimer expiraEm={o.pix_expira_em} />
              <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>pra pagar antes do código expirar</div>
            </div>
          )}
          <code id="pixCode">{o.pix_payload}</code>
          <CopyPix code={o.pix_payload!} />
          {env.paymentProvider === "mock" ? (
            <>
              <SimularPagamento id={o.id} />
              <span className="dev-note">Modo teste: este Pix é simulado e não cobra nada.</span>
            </>
          ) : (
            <span style={{ fontSize: 12, color: "var(--muted)" }}>A página atualiza sozinha quando o pagamento cair.</span>
          )}
        </div>
      )}
    </main>
  );
}
