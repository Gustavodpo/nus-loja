import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/icons";
import { listarCupons } from "@/lib/cupons";
import { adminAtual } from "@/lib/supabase/server";
import { alternarCupom, salvarCupom } from "../actions";
import { Sair } from "../Sair";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cupons", robots: { index: false } };

const ERROS: Record<string, string> = {
  codigo: "Código inválido: use de 3 a 30 letras, números, - ou _ (sem espaço nem acento).",
  pct: "Desconto inválido: use um número entre 1 e 90.",
};

export default async function Cupons({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const { erro, ok } = await searchParams;
  const cupons = await listarCupons();

  return (
    <>
      <header className="ck-head">
        <div className="wrap">
          <Link href="/"><Logo /></Link>
          <span className="secure"><Link href="/admin" style={{ fontWeight: 600 }}>Pedidos</Link> · {email} · <Sair /></span>
        </div>
      </header>
      <main className="wrap adm">
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Cupons de desconto</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px", maxWidth: "62ch" }}>
          Criou aqui, já vale no site. O cliente digita o código no checkout e o desconto sai do total (Pix ou cartão).
          Se salvar um código que já existe, ele é atualizado com o novo %.
        </p>
        {erro && <div className="form-err" role="alert">{ERROS[erro] ?? "Não deu pra salvar."}</div>}
        {ok && <div className="form-err" role="status" style={{ background: "rgba(252,212,8,.28)", color: "var(--ink)", borderColor: "transparent" }}>Cupom {ok} salvo e ativo.</div>}

        <form action={salvarCupom} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "0 0 26px" }}>
          <input name="codigo" placeholder="CÓDIGO (ex.: NATAL10)" required style={{ width: 220, textTransform: "uppercase" }} />
          <input name="pct" placeholder="% de desconto" inputMode="decimal" required style={{ width: 130 }} />
          <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontSize: 14 }}>
            <input type="checkbox" name="primeira_compra" /> Só primeira compra (1 por CPF)
          </label>
          <button className="btn btn-ink">Criar cupom</button>
        </form>

        <div className="adm-scroll">
          <table>
            <thead>
              <tr><th>Código</th><th>Desconto</th><th>Regra</th><th>Usos (pagos)</th><th>Status</th></tr>
            </thead>
            <tbody>
              {cupons.length === 0 && <tr><td colSpan={5} style={{ color: "var(--muted)" }}>Nenhum cupom ainda.</td></tr>}
              {cupons.map((c) => (
                <tr key={c.codigo}>
                  <td style={{ fontWeight: 600, letterSpacing: ".04em" }}>{c.codigo}</td>
                  <td>{c.pct.toLocaleString("pt-BR")}%</td>
                  <td><small>{c.primeira_compra ? "Só primeira compra (CPF sem pedido pago)" : "Qualquer compra"}</small></td>
                  <td>{c.usos}</td>
                  <td>
                    <form action={alternarCupom} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input type="hidden" name="codigo" value={c.codigo} />
                      <input type="hidden" name="ativo" value={c.ativo ? "0" : "1"} />
                      <span className={`status-pill ${c.ativo ? "pago" : "cancelado"}`}>{c.ativo ? "Ativo" : "Desligado"}</span>
                      <button className="btn btn-line" style={{ height: 36, padding: "0 14px", fontSize: 13 }}>{c.ativo ? "Desligar" : "Ligar"}</button>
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
