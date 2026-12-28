import Link from "next/link";
import { redirect } from "next/navigation";
import { listarAcoes, mesPorExtenso, totalImpacto } from "@/lib/impacto";
import { adminAtual } from "@/lib/supabase/server";
import { AdminHeader } from "../AdminHeader";
import { salvarAcao } from "./actions";
import { Arquivo } from "./Arquivo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Impacto", robots: { index: false } };

const ERROS: Record<string, string> = {
  texto: "Preencha o nome e o resumo da ação.",
  mes: "Escolha o mês da ação.",
  pessoas: "Informe quantas pessoas foram impactadas (número inteiro, a partir de 1).",
  capa: "Envie uma foto de capa.",
  video: "O vídeo precisa ser enviado por aqui.",
  repetida: "Já existe uma ação com esse nome nesse mês. Edite a que está na lista.",
  banco: "O banco de dados não está ligado neste ambiente.",
};

export default async function AdminImpacto({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; editar?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const { erro, ok, editar } = await searchParams;
  const acoes = await listarAcoes();
  const a = acoes.find((x) => x.slug === editar);
  const t = totalImpacto(acoes.filter((x) => x.publicado));

  return (
    <>
      <AdminHeader email={email} atual="/admin/impacto" />
      <main className="wrap adm">
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Vidas impactadas</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px", maxWidth: "62ch" }}>
          O contador do site mostra <b>{t.maisDe && "+"}{t.pessoas.toLocaleString("pt-BR")}</b>: é a soma das ações visíveis.
          Cada ação salva aqui entra em <Link href="/impacto" style={{ textDecoration: "underline" }}>/impacto</Link> e soma sozinha.
        </p>
        {erro && <div className="form-err" role="alert">{ERROS[erro] ?? "Não deu pra salvar."}</div>}
        {ok && <div className="form-err" role="status" style={{ background: "rgba(252,212,8,.28)", color: "var(--ink)", borderColor: "transparent" }}>Ação salva. O site já está atualizado.</div>}

        <div className="adm-scroll" style={{ marginBottom: 28 }}>
          <table>
            <thead><tr><th>Ação</th><th>Mês</th><th>Pessoas</th><th>Vídeo</th><th>No site</th><th></th></tr></thead>
            <tbody>
              {acoes.map((x) => (
                <tr key={x.slug}>
                  <td style={{ fontWeight: 600 }}>{x.titulo}</td>
                  <td>{mesPorExtenso(x.mes)}</td>
                  <td>{x.mais_de && "+"}{x.pessoas.toLocaleString("pt-BR")} {x.publico}</td>
                  <td>{x.video_url ? "Sim" : "Não"}</td>
                  <td><span className={`status-pill ${x.publicado ? "pago" : "cancelado"}`}>{x.publicado ? "Visível" : "Oculta"}</span></td>
                  <td><Link href={`/admin/impacto?editar=${x.slug}#form`} style={{ textDecoration: "underline" }}>Editar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 id="form" style={{ margin: "0 0 14px" }}>{a ? `Editar: ${a.titulo}` : "Nova ação"}</h2>
        <form key={a?.slug ?? "nova"} action={salvarAcao} className="adm-acao">
          <input type="hidden" name="slug" value={a?.slug ?? ""} />
          <label className="adm-campo">Nome da ação<input name="titulo" required defaultValue={a?.titulo} /></label>
          <label className="adm-campo">Mês<input name="mes" type="month" required defaultValue={a?.mes} placeholder="2027-01" /></label>
          <label className="adm-campo">Quantas pessoas<input name="pessoas" inputMode="numeric" required defaultValue={a?.pessoas} /></label>
          <label className="adm-campo">Quem são (crianças, famílias…)<input name="publico" defaultValue={a?.publico} placeholder="pessoas" /></label>
          <label className="adm-campo">Onde<input name="local" defaultValue={a?.local ?? ""} /></label>
          <label className="adm-campo">Projeto parceiro<input name="parceiro" defaultValue={a?.parceiro ?? ""} /></label>
          <label className="adm-campo">Instagram do parceiro<input name="parceiro_instagram" defaultValue={a?.parceiro_instagram ?? ""} placeholder="sem @" /></label>
          <label className="adm-campo">O que foi entregue (separe por vírgula)<input name="entregas" defaultValue={a?.entregas.join(", ")} /></label>
          <label className="adm-campo largo">Resumo<textarea name="resumo" rows={4} required defaultValue={a?.resumo} /></label>
          <Arquivo nome="capa_url" rotulo="Foto de capa, em pé (JPG, PNG ou WebP)" accept="image/jpeg,image/png,image/webp" inicial={a?.capa_url ?? ""} />
          <Arquivo nome="video_url" rotulo="Vídeo, em pé (MP4 até 50 MB, opcional)" accept="video/mp4" inicial={a?.video_url ?? ""} />
          <Arquivo nome="previa_url" rotulo="Trecho curto para a home (MP4, opcional; roda sem som)" accept="video/mp4" inicial={a?.previa_url ?? ""} />
          <p className="largo" style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>Se aparecer criança na foto ou no vídeo, publique só com autorização dos responsáveis.</p>
          <div className="largo" style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center" }}>
            <label><input type="checkbox" name="mais_de" defaultChecked={a?.mais_de} /> É &quot;mais de&quot; esse número (mostra o +)</label>
            <label><input type="checkbox" name="publicado" defaultChecked={a?.publicado ?? true} /> Mostrar no site e somar no contador</label>
          </div>
          <div className="largo" style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-ink">{a ? "Salvar" : "Publicar ação"}</button>
            {a && <Link href="/admin/impacto" className="btn btn-line">Cancelar</Link>}
          </div>
        </form>
      </main>
    </>
  );
}
