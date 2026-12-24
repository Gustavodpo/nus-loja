import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { PRODUCTS } from "@/data/products";
import { env } from "@/lib/env";
import { carregarPainel, PERIODOS, type LinhaPainel, type Periodo } from "@/lib/painel";
import { adminAtual } from "@/lib/supabase/server";
import { AdminHeader } from "../AdminHeader";
import { AoVivo } from "./AoVivo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Painel", robots: { index: false } };

const COLUNAS = {
  vistas: "Vistas",
  cliques: "Cliques na vitrine",
  sacola: "Foram pra sacola",
  mostruario: "No mostruário",
  vendidos: "Vendidos",
  estoque: "Estoque",
} as const;
type Coluna = keyof typeof COLUNAS;

const n = (v: number) => v.toLocaleString("pt-BR");
const nomeOrigem = (o: string) =>
  o.startsWith("mostruario-") ? `Mostruário ${o.slice(11).replace(/-/g, " ")}` : o === "mostruario" ? "Mostruário" : o.replace(/-/g, " ");

function Estoque({ v, locais }: { v?: number; locais?: string }) {
  if (v !== undefined && locais) return <span title={locais}><Estoque v={v} /></span>;
  if (v === undefined) return <span className="pn-pill neutro" title="Este modelo ainda não tem contagem de estoque no sistema">Sem contagem</span>;
  if (v === 0) return <span className="pn-pill zero">Volta em breve</span>;
  if (v === 1) return <span className="pn-pill um">Última unidade</span>;
  return <span className="pn-pill ok">{v} unidades</span>;
}

function Barra({ v, max, cor = "ink" }: { v: number; max: number; cor?: "ink" | "amarelo" }) {
  return (
    <span className="pn-bar">
      <span className={`pn-bar-fill ${cor}`} style={{ width: `${max ? Math.max(v ? 3 : 0, (v / max) * 100) : 0}%` }} />
      <b>{n(v)}</b>
    </span>
  );
}

function Modelo({ l }: { l: LinhaPainel }) {
  return (
    <Link href={`/produto/${l.slug}`} target="_blank" className="pn-modelo">
      <Image src={l.imagem} alt="" width={52} height={52} />
      <span>{l.nome}</span>
    </Link>
  );
}

function Lista({ titulo, dica, itens, valor, vazio, cor }: { titulo: string; dica: string; itens: LinhaPainel[]; valor: (l: LinhaPainel) => number; vazio: string; cor?: "ink" | "amarelo" }) {
  const max = Math.max(1, ...itens.map(valor));
  return (
    <section className="pn-card">
      <h2>{titulo}</h2>
      <p className="pn-dica">{dica}</p>
      {itens.length === 0 ? <p className="pn-dica">{vazio}</p> : (
        <ol>
          {itens.map((l) => (
            <li key={l.slug}><Modelo l={l} /><Barra v={valor(l)} max={max} cor={cor} /></li>
          ))}
        </ol>
      )}
    </section>
  );
}

type SP = { periodo?: string; ordem?: string; qr?: string; local?: string };

export default async function Painel({ searchParams }: { searchParams: Promise<SP> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const sp = await searchParams;
  const periodo: Periodo = sp.periodo && sp.periodo in PERIODOS ? (sp.periodo as Periodo) : "30";
  const ordem: Coluna = sp.ordem && sp.ordem in COLUNAS ? (sp.ordem as Coluna) : "vistas";
  const { linhas, origens, totalScans, semBanco } = await carregarPainel(periodo);

  const soma = (f: (l: LinhaPainel) => number) => linhas.reduce((a, l) => a + f(l), 0);
  const tot = {
    vistas: soma((l) => l.vistas),
    cliques: soma((l) => l.cliques),
    sacola: soma((l) => l.sacola),
    vendidos: soma((l) => l.vendidos),
    estoque: soma((l) => l.estoque ?? 0),
  };
  const semContagem = linhas.filter((l) => l.estoque === undefined).length;
  const disponivel = (l: LinhaPainel) => l.estoque === undefined || l.estoque > 0;
  const por = (f: (l: LinhaPainel) => number) => (a: LinhaPainel, b: LinhaPainel) => f(b) - f(a) || a.nome.localeCompare(b.nome);

  const maisVistos = [...linhas].filter((l) => l.vistas > 0).sort(por((l) => l.vistas)).slice(0, 5);
  const maisVendidos = [...linhas].filter((l) => l.vendidos > 0).sort(por((l) => l.vendidos)).slice(0, 5);
  const menosVistos = [...linhas].filter(disponivel).sort((a, b) => a.vistas - b.vistas || a.nome.localeCompare(b.nome)).slice(0, 5);
  const maisMostruario = [...linhas].filter((l) => l.mostruario > 0).sort(por((l) => l.mostruario)).slice(0, 5);
  // Procurados que estão acabando: estoque 0 ou 1 e alguém olhou no período
  const atencao = linhas.filter((l) => l.estoque !== undefined && l.estoque <= 1 && l.vistas + l.cliques > 0).sort(por((l) => l.vistas + l.cliques)).slice(0, 5);

  // Potenciais vendáveis: à venda, com interesse (vistas, cliques, sacola) e pouca venda.
  // Sacola pesa mais porque é quem quase comprou.
  const interesse = (l: LinhaPainel) => l.vistas + l.cliques + 3 * l.sacola;
  const potenciais = linhas
    .filter((l) => disponivel(l) && interesse(l) > 0 && l.vendidos <= 1)
    .sort(por(interesse))
    .slice(0, 5);

  const valorCol = (l: LinhaPainel, c: Coluna) => (c === "estoque" ? (l.estoque ?? -1) : l[c]);
  const tabela = [...linhas].sort((a, b) => valorCol(b, ordem) - valorCol(a, ordem) || a.nome.localeCompare(b.nome));
  const maxCol = Object.fromEntries((Object.keys(COLUNAS) as Coluna[]).map((c) => [c, Math.max(1, ...linhas.map((l) => valorCol(l, c)))])) as Record<Coluna, number>;
  const url = (p: Partial<SP>) => {
    const q = new URLSearchParams({ periodo, ordem, ...(sp.qr ? { qr: sp.qr } : {}), ...(sp.local ? { local: sp.local } : {}), ...p });
    return `/admin/painel?${q}`;
  };

  // Gerador de link/QR para o mostruário
  const base = env.siteUrl.replace(/\/$/, "");
  const local = (sp.local ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28);
  const alvo = sp.qr === "historia" ? "/historia" : sp.qr && PRODUCTS.some((p) => p.slug === sp.qr) ? `/produto/${sp.qr}` : null;
  const linkQr = alvo && local ? `${base}${alvo}?mostruario=${local}` : null;
  const svgQr = linkQr ? await QRCode.toString(linkQr, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#121212", light: "#ffffff" } }) : null;

  return (
    <>
      <AdminHeader email={email} atual="/admin/painel" />
      <main className="wrap adm pn">
        <h1 className="h2" style={{ margin: "0 0 6px" }}>Painel dos óculos</h1>
        <p className="pn-dica" style={{ margin: "0 0 16px" }}>
          O que as pessoas mais olham, o que mais vende e quanto tem em estoque. Os números começaram a ser contados em 21/12/2026.
        </p>
        {semBanco && <div className="form-err" role="alert">Banco não configurado: os números de cliques e vendas aparecem zerados.</div>}

        <div className="pn-filtros">
          {(Object.keys(PERIODOS) as Periodo[]).map((p) => (
            <Link key={p} href={url({ periodo: p })} className={`fchip ${p === periodo ? "on" : ""}`}>{PERIODOS[p]}</Link>
          ))}
          <AoVivo />
        </div>

        <div className="pn-kpis">
          <div className="pn-kpi"><span>Páginas de óculos abertas</span><b>{n(tot.vistas)}</b></div>
          <div className="pn-kpi"><span>Cliques na vitrine</span><b>{n(tot.cliques)}</b></div>
          <div className="pn-kpi"><span>Foram pra sacola</span><b>{n(tot.sacola)}</b></div>
          <div className="pn-kpi"><span>Acessos pelo mostruário e links</span><b>{n(totalScans)}</b></div>
          <div className="pn-kpi destaque"><span>Óculos vendidos</span><b>{n(tot.vendidos)}</b></div>
          <div className="pn-kpi"><span>Peças em estoque agora (todos os locais)</span><b>{n(tot.estoque)}</b>{semContagem > 0 && <small>{semContagem} modelos sem contagem</small>}</div>
        </div>

        <div className="pn-grid">
          <Lista titulo="Potenciais vendáveis" dica="À venda, com muita gente olhando ou pondo na sacola e no máximo 1 venda no período. Bons pra divulgar ou pôr no mostruário. O número soma vistas, cliques e sacola (sacola vale 3)." itens={potenciais} valor={interesse} vazio="Aparece assim que o site registrar as primeiras visitas." />
          <Lista titulo="Mais olhados" dica="Páginas do óculos abertas no site." itens={maisVistos} valor={(l) => l.vistas} vazio="Ainda ninguém abriu um óculos neste período." />
          <Lista titulo="Mais vendidos" dica="Unidades em pedidos pagos." itens={maisVendidos} valor={(l) => l.vendidos} vazio="Nenhuma venda paga neste período." cor="amarelo" />
          <Lista titulo="Mais olhados no mostruário" dica="Pessoas que chegaram pelo NFC/QR do mostruário." itens={maisMostruario} valor={(l) => l.mostruario} vazio="Nenhum acesso pelo mostruário ainda. Gere os links aqui embaixo." />
          <Lista titulo="Menos olhados" dica="Disponíveis pra venda e com menos visitas. Vale divulgar." itens={menosVistos} valor={(l) => l.vistas} vazio="Nada por aqui." />
          <Lista titulo="Procurados e acabando" dica="Estoque zerado ou última unidade, mas com gente olhando." itens={atencao} valor={(l) => l.vistas + l.cliques} vazio="Nenhum modelo procurado está acabando." />
        </div>

        <h2 className="pn-h2">Todos os modelos</h2>
        <p className="pn-dica" style={{ margin: "0 0 10px" }}>Clique no nome de uma coluna para ordenar por ela.</p>
        <div className="adm-scroll">
          <table className="pn-tabela">
            <thead>
              <tr>
                <th>Modelo</th>
                {(Object.keys(COLUNAS) as Coluna[]).map((c) => (
                  <th key={c}><Link href={url({ ordem: c })} className={c === ordem ? "on" : ""}>{COLUNAS[c]}{c === ordem ? " ↓" : ""}</Link></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabela.map((l) => (
                <tr key={l.slug}>
                  <td><Modelo l={l} /></td>
                  <td title={`${n(l.pessoas)} pessoas diferentes`}><Barra v={l.vistas} max={maxCol.vistas} /></td>
                  <td><Barra v={l.cliques} max={maxCol.cliques} /></td>
                  <td><Barra v={l.sacola} max={maxCol.sacola} /></td>
                  <td><Barra v={l.mostruario} max={maxCol.mostruario} /></td>
                  <td><Barra v={l.vendidos} max={maxCol.vendidos} cor="amarelo" /></td>
                  <td><Estoque v={l.estoque} locais={l.estoqueLocais} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="pn-h2">Mostruários e links</h2>
        {origens.length === 0 ? (
          <p className="pn-dica">Nenhum acesso por mostruário ou link de divulgação neste período.</p>
        ) : (
          <div className="adm-scroll">
            <table>
              <thead><tr><th>De onde veio</th><th>Acessos pelo link</th><th>Óculos abertos depois</th></tr></thead>
              <tbody>
                {origens.map((o) => (
                  <tr key={o.origem}><td style={{ fontWeight: 600, textTransform: "capitalize" }}>{nomeOrigem(o.origem)}</td><td>{n(o.scans)}</td><td>{n(o.vistas)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <section className="pn-card pn-gerador">
          <h2>Gerar link do mostruário (NFC ou QR)</h2>
          <p className="pn-dica">
            Grave este link na etiqueta NFC ou imprima o QR ao lado de cada óculos. Quem encostar o celular cai na página certa e o acesso
            aparece aqui no painel, separado por local.
          </p>
          <form method="get" action="/admin/painel" className="pn-form">
            <input type="hidden" name="periodo" value={periodo} />
            <input type="hidden" name="ordem" value={ordem} />
            <input name="local" placeholder="Local (ex.: quintal)" defaultValue={sp.local ?? ""} required style={{ width: 200 }} />
            <select name="qr" defaultValue={sp.qr ?? "historia"}>
              <option value="historia">Página História (conheça nossa história)</option>
              {PRODUCTS.filter((p) => p.ativo).map((p) => <option key={p.slug} value={p.slug}>{p.variante ? `${p.nome} ${p.variante}` : p.nome}</option>)}
            </select>
            <button className="btn btn-ink">Gerar</button>
          </form>
          {linkQr && svgQr && (
            <div className="pn-qr">
              <div className="pn-qr-img" dangerouslySetInnerHTML={{ __html: svgQr }} />
              <div>
                <p className="pn-dica" style={{ margin: "0 0 6px" }}>Link para gravar no NFC:</p>
                <code>{linkQr}</code>
                <p className="pn-dica" style={{ marginTop: 10 }}>Para salvar o QR, clique com o botão direito na imagem ou tire um print.</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
