import { redirect } from "next/navigation";
import { PRODUCTS } from "@/data/products";
import { LOCAIS, nomeLocal } from "@/config/pontos";
import { COLECOES } from "@/config/store";
import { estoqueDetalhado, RESERVA_MIN } from "@/lib/estoque";
import { nomeCompleto } from "@/lib/pricing";
import { adminAtual } from "@/lib/supabase/server";
import { salvarEstoque } from "../actions";
import { AdminHeader } from "../AdminHeader";
import { Imprimir } from "./Imprimir";

export const dynamic = "force-dynamic";
export const metadata = { title: "Estoque", robots: { index: false } };

const data = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "";

export default async function Estoque({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const { erro, ok } = await searchParams;
  const det = await estoqueDetalhado();

  // Vitrine + qualquer modelo fora da vitrine que tenha estoque contado.
  const modelos = PRODUCTS.filter((p) => p.ativo || LOCAIS.some((l) => det[p.slug]?.[l].contado != null))
    .sort((a, b) => a.ordem - b.ordem);
  const linhas = modelos.map((p) => {
    const m = det[p.slug];
    const disp = LOCAIS.map((l) => m?.[l].disponivel ?? null);
    const controlado = disp.some((d) => d !== null);
    const total = disp.reduce<number>((a, d) => a + (d ?? 0), 0);
    return { p, m, disp, controlado, total };
  });
  const totais = LOCAIS.map((_, i) => linhas.reduce((a, l) => a + (l.disp[i] ?? 0), 0));
  const naoContados = linhas.filter((l) => !l.controlado && l.p.ativo).length;
  const agora = data(new Date().toISOString());

  return (
    <>
      <AdminHeader email={email} atual="/admin/estoque" />
      <main className="wrap adm estoque">
        <div className="only-print" style={{ marginBottom: 12 }}>
          <b style={{ fontSize: 20 }}>NUS · Estoque</b> <span style={{ marginLeft: 8 }}>{agora}</span>
        </div>
        <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 12, flexWrap: "wrap", margin: "0 0 14px" }}>
          <div>
            <h1 className="h2" style={{ margin: "0 0 6px" }}>Estoque</h1>
            <p style={{ color: "var(--muted)", margin: 0, maxWidth: "70ch" }}>
              Os números são o que existe <b>agora</b> em cada lugar, já descontadas as vendas (e Pix gerados há menos de {RESERVA_MIN} min).
              Para corrigir, digite o que você contou fisicamente e salve: vira a nova base. Campo vazio = modelo sem controle (o site vende sem limite).
              O site só vende o estoque <b>Central</b>; cada mostruário vende só o que está nele.
            </p>
          </div>
          <Imprimir />
        </div>
        {erro && <div className="form-err no-print" role="alert">Quantidade inválida: use números inteiros de 0 a 999.</div>}
        {ok && <div className="form-err no-print" role="status" style={{ background: "rgba(252,212,8,.28)", color: "var(--ink)", borderColor: "transparent" }}>{ok === "0" ? "Nada mudou." : `Estoque salvo (${ok} ${ok === "1" ? "alteração" : "alterações"}).`}</div>}
        {naoContados > 0 && <p className="no-print" style={{ color: "#8A1C1C", fontSize: 14 }}>{naoContados} {naoContados === 1 ? "modelo da vitrine está" : "modelos da vitrine estão"} sem contagem (marcados como “não contado”).</p>}

        <form action={salvarEstoque}>
          <div className="adm-scroll">
            <table>
              <thead>
                <tr>
                  <th>Modelo</th>
                  {LOCAIS.map((l) => <th key={l}>{nomeLocal(l)}</th>)}
                  <th>Total</th>
                  <th className="no-print">Já vendidos</th>
                  <th className="only-print">Conferido</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(({ p, m, disp, controlado, total }) => (
                  <tr key={p.slug}>
                    <td>
                      <b>{nomeCompleto(p)}</b>
                      <br /><small style={{ color: "var(--muted)" }}>{p.colecao ? COLECOES[p.colecao].nome : p.linha}{p.ativo ? "" : " · fora da vitrine"}</small>
                    </td>
                    {LOCAIS.map((l, i) => {
                      const e = m?.[l];
                      const v = disp[i];
                      return (
                        <td key={l}>
                          <input type="hidden" name={`o:${p.slug}:${l}`} value={v ?? ""} />
                          <input className="no-print" name={`q:${p.slug}:${l}`} defaultValue={v ?? ""} inputMode="numeric" placeholder="—" style={{ width: 64 }} aria-label={`${nomeCompleto(p)} em ${nomeLocal(l)}`} />
                          <span className="only-print">{v ?? "—"}</span>
                          {e && e.contado !== null && (e.vendido > 0 || e.reservado > 0) && (
                            <small className="no-print" style={{ display: "block", color: "var(--muted)", marginTop: 4 }}>
                              contou {e.contado} em {data(e.contadoEm)}: −{e.vendido} vendido{e.reservado ? `, −${e.reservado} reservado` : ""}
                            </small>
                          )}
                        </td>
                      );
                    })}
                    <td><b>{controlado ? total : "não contado"}</b></td>
                    <td className="no-print">{m?.vendidoTotal ?? 0}</td>
                    <td className="only-print"><span className="caixa" /></td>
                  </tr>
                ))}
                <tr>
                  <td><b>Total</b></td>
                  {totais.map((t, i) => <td key={LOCAIS[i]}><b>{t}</b></td>)}
                  <td><b>{totais.reduce((a, b) => a + b, 0)}</b></td>
                  <td className="no-print">{linhas.reduce((a, l) => a + (l.m?.vendidoTotal ?? 0), 0)}</td>
                  <td className="only-print" />
                </tr>
              </tbody>
            </table>
          </div>
          <button className="btn btn-ink no-print" style={{ marginTop: 16 }}>Salvar contagem</button>
        </form>
      </main>
    </>
  );
}
