"use client";

/* Só existe na prévia estática (scripts/build-preview.sh). Simula a página do pedido. */
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { Icon, Sun } from "@/components/icons";
import { PixTimer } from "@/components/OrderStatus";
import { brl } from "@/lib/format";

type P = { numero: number; metodo: string; total: number; parcelas: number; itens: { nome: string; qtd: number; preco: number }[]; pago: boolean; criado: string };

export default function PedidoPreview() {
  const { toast } = useCart();
  const [o, setO] = useState<P | null>(null);
  const [qr, setQr] = useState<string>("");
  const [exp] = useState(() => new Date(Date.now() + 30 * 60000).toISOString());
  const payload = o ? `00020126580014BR.GOV.BCB.PIX0136PREVIA-NUS-SEM-COBRANCA5204000053039865406${o.total.toFixed(2)}5802BR5903NUS6007GOIANIA6304ABCD` : "";
  useEffect(() => {
    try { setO(JSON.parse(localStorage.getItem("nus-preview-pedido") || "null")); } catch { /* */ }
  }, []);
  useEffect(() => { if (payload) QRCode.toDataURL(payload, { margin: 1, width: 440 }).then(setQr); }, [payload]);
  const pagar = () => { if (!o) return; const n = { ...o, pago: true }; setO(n); try { localStorage.setItem("nus-preview-pedido", JSON.stringify(n)); } catch { /* */ } };

  if (!o) return <main className="view wrap done"><div><h1 className="display">Nenhum pedido</h1><Link href="/colecao" className="link-arrow">Ver modelos <Icon name="arrow" /></Link></div></main>;
  const steps = [
    { t: "Pedido recebido", s: new Date(o.criado).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }), on: true },
    { t: "Pagamento aprovado", s: o.pago ? "Confirmado" : "Assim que o Pix cair", on: o.pago },
    { t: "Postado nos Correios", s: "Você recebe o código de rastreio", on: false },
    { t: "Entregue", s: "Bom sol!", on: false },
  ];
  return (
    <main className="view wrap done">
      <div>
        <span className="eyebrow">Pedido #NUS-0{o.numero} · prévia</span>
        <h1 className="display">{o.pago ? "Pedido confirmado" : "Quase lá"}<Sun style={{ width: ".55em", color: "var(--sun-deep)", marginLeft: ".08em" }} /></h1>
        <p style={{ color: "var(--muted)", fontSize: 17, maxWidth: "42ch", margin: "0 0 30px" }}>
          {o.pago ? `Recebemos o pagamento de ${brl(o.total)}. Avisamos por e-mail quando o seu óculos for postado.` : `Pague o Pix de ${brl(o.total)} e o pedido é confirmado na hora.`}
        </p>
        <ol className="track">
          {steps.map((s) => (
            <li key={s.t} className={s.on ? "on" : ""}>
              <span className="dot">{s.on && <Icon name="check" style={{ width: 14, height: 14, stroke: "var(--ink)", fill: "none", strokeWidth: 2.4 }} />}</span>
              <div><b>{s.t}</b><span>{s.s}</span></div>
            </li>
          ))}
        </ol>
        <div style={{ display: "grid", gap: 8, margin: "10px 0 24px", fontSize: 14 }}>
          {o.itens.map((i) => <div key={i.nome} className="sum-row"><span>{i.qtd}× {i.nome}</span><span className="price">{brl(i.preco * i.qtd)}</span></div>)}
          <div className="sum-row total"><span>Total</span><span className="price">{brl(o.total)}</span></div>
        </div>
        <Link href="/colecao" className="link-arrow">Continuar comprando <Icon name="arrow" /></Link>
      </div>
      {!o.pago && (
        <div className="pix">
          <span className="eyebrow">Pague com Pix</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {qr && <img className="qr" src={qr} alt="QR code do Pix (simulado)" />}
          <div><PixTimer expiraEm={exp} /><div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>pra pagar antes do código expirar</div></div>
          <code id="pixCode">{payload}</code>
          <button className="btn btn-ink block" onClick={async () => { try { await navigator.clipboard.writeText(payload); toast("Código copiado"); } catch { toast("Selecione e copie o código"); } }}>Copiar código Pix</button>
          <button className="btn btn-line block" onClick={pagar}>Simular pagamento (prévia)</button>
          <span className="dev-note">Prévia: este Pix é de mentira e não cobra nada.</span>
        </div>
      )}
    </main>
  );
}
