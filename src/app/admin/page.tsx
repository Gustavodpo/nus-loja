import Link from "next/link";
import { redirect } from "next/navigation";
import { nomeCanal, type Canal } from "@/config/pontos";
import { brl } from "@/lib/format";
import { codigoPedido, listOrders, METODO_LABEL, STATUS_LABEL, type OrderStatus } from "@/lib/orders";
import { adminAtual } from "@/lib/supabase/server";
import { atualizarPedido } from "./actions";
import { AdminHeader } from "./AdminHeader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const { status: filtro } = await searchParams;
  const all = await listOrders();
  const orders = filtro ? all.filter((o) => o.status === filtro) : all;
  const pagos = all.filter((o) => ["pago", "enviado", "entregue"].includes(o.status));
  const aEnviar = all.filter((o) => o.status === "pago" && (o.canal ?? "site") === "site").length;
  const porCanal = new Map<Canal, { n: number; total: number }>();
  for (const o of pagos) {
    const c = porCanal.get(o.canal ?? "site") ?? { n: 0, total: 0 };
    porCanal.set(o.canal ?? "site", { n: c.n + 1, total: c.total + Number(o.total) });
  }

  return (
    <>
      <AdminHeader email={email} atual="/admin" />
      <main className="wrap adm">
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Pedidos</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>
          {pagos.length} pagos · {brl(pagos.reduce((a, o) => a + Number(o.total), 0))} faturado · <b style={{ color: "var(--ink)" }}>{aEnviar} pra enviar</b>
          {porCanal.size > 1 && <><br />{[...porCanal].map(([c, v]) => `${nomeCanal(c)}: ${v.n} (${brl(v.total)})`).join(" · ")}</>}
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
              <tr><th>Pedido</th><th>Cliente</th><th>Entrega / canal</th><th>Itens</th><th>Total</th><th>Status / rastreio</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6} style={{ color: "var(--muted)" }}>Nenhum pedido ainda.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/pedido/${o.id}`} style={{ fontWeight: 600 }}>{codigoPedido(o.numero)}</Link><br />
                    <small style={{ color: "var(--muted)" }}>{new Date(o.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</small>
                  </td>
                  <td>{o.nome}<br /><small style={{ color: "var(--muted)" }}>{o.email}{o.email && <br />}{o.telefone}{o.cpf ? ` · CPF ${o.cpf}` : ""}</small></td>
                  <td>{o.endereco && (o.canal ?? "site") === "site"
                    ? <small>{o.endereco.rua}, {o.endereco.numero}{o.endereco.complemento ? ` (${o.endereco.complemento})` : ""}<br />{o.endereco.bairro} · {o.endereco.cidade}/{o.endereco.uf}<br />CEP {o.endereco.cep}</small>
                    : <small><b>{nomeCanal(o.canal)}</b><br />Sem entrega (levou na hora)</small>}</td>
                  <td><small>{o.itens.map((i) => <div key={i.slug}>{i.qtd}× {i.nome}</div>)}</small></td>
                  <td className="price">{brl(Number(o.total))}<br /><small style={{ color: "var(--muted)" }}>{o.metodo === "cartao" ? `Cartão ${o.parcelas}x` : METODO_LABEL[o.metodo] ?? o.metodo}{o.cupom ? <><br />Cupom {o.cupom} (−{brl(Number(o.desconto))})</> : null}</small></td>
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
