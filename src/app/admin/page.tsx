import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/icons";
import { brl } from "@/lib/format";
import { codigoPedido, listOrders, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { adminAtual } from "@/lib/supabase/server";
import { atualizarPedido } from "./actions";
import { Sair } from "./Sair";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const { status: filtro } = await searchParams;
  const all = await listOrders();
  const orders = filtro ? all.filter((o) => o.status === filtro) : all;
  const pagos = all.filter((o) => ["pago", "enviado", "entregue"].includes(o.status));
  const aEnviar = all.filter((o) => o.status === "pago").length;

  return (
    <>
      <header className="ck-head">
        <div className="wrap">
          <Link href="/"><Logo /></Link>
          <span className="secure"><Link href="/admin/cupons" style={{ fontWeight: 600 }}>Cupons</Link> · {email} · <Sair /></span>
        </div>
      </header>
      <main className="wrap adm">
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Pedidos</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>
          {pagos.length} pagos · {brl(pagos.reduce((a, o) => a + Number(o.total), 0))} faturado · <b style={{ color: "var(--ink)" }}>{aEnviar} pra enviar</b>
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
          <Link href="/admin" className={`fchip ${!filtro ? "on" : ""}`} style={{ display: "inline-flex", alignItems: "center" }}>Todos</Link>
          {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
            <Link key={s} href={`/admin?status=${s}`} className={`fchip ${filtro === s ? "on" : ""}`} style={{ display: "inline-flex", alignItems: "center" }}>{STATUS_LABEL[s]}</Link>
          ))}
        </div>
        <div className="adm-scroll">
          <table>
            <thead>
              <tr><th>Pedido</th><th>Cliente</th><th>Entrega</th><th>Itens</th><th>Total</th><th>Status / rastreio</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6} style={{ color: "var(--muted)" }}>Nenhum pedido ainda.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/pedido/${o.id}`} style={{ fontWeight: 600 }}>{codigoPedido(o.numero)}</Link><br />
                    <small style={{ color: "var(--muted)" }}>{new Date(o.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</small>
                  </td>
                  <td>{o.nome}<br /><small style={{ color: "var(--muted)" }}>{o.email}<br />{o.telefone} · CPF {o.cpf}</small></td>
                  <td><small>{o.endereco.rua}, {o.endereco.numero}{o.endereco.complemento ? ` (${o.endereco.complemento})` : ""}<br />{o.endereco.bairro} · {o.endereco.cidade}/{o.endereco.uf}<br />CEP {o.endereco.cep}</small></td>
                  <td><small>{o.itens.map((i) => <div key={i.slug}>{i.qtd}× {i.nome}</div>)}</small></td>
                  <td className="price">{brl(Number(o.total))}<br /><small style={{ color: "var(--muted)" }}>{o.metodo === "pix" ? "Pix" : `Cartão ${o.parcelas}x`}{o.cupom ? <><br />Cupom {o.cupom} (−{brl(Number(o.desconto))})</> : null}</small></td>
                  <td>
                    <span className={`status-pill ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                    <form action={atualizarPedido} style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                      <input type="hidden" name="id" value={o.id} />
                      <select name="status" defaultValue={o.status}>
                        {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                      <input name="rastreio" placeholder="Código de rastreio" defaultValue={o.rastreio ?? ""} style={{ width: 160 }} />
                      <button className="btn btn-ink">Salvar</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
