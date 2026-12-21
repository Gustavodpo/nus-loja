import { redirect } from "next/navigation";
import { PRODUCTS } from "@/data/products";
import { PONTOS, localDoCanal, nomeCanal, type Canal, type Ponto } from "@/config/pontos";
import { estoqueAtual } from "@/lib/estoque";
import { brl } from "@/lib/format";
import { codigoPedido } from "@/lib/orders";
import { nomeCompleto, precoDe } from "@/lib/pricing";
import { adminAtual } from "@/lib/supabase/server";
import { registrarVenda } from "../actions";
import { AdminHeader } from "../AdminHeader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Registrar venda", robots: { index: false } };

const ERROS: Record<string, string> = {
  canal: "Escolha onde foi a venda.",
  metodo: "Escolha como o cliente pagou.",
  qtd: "Quantidade inválida.",
  modelo: "Escolha o modelo.",
  estoque: "Não tem essa quantidade nesse local. Confira o estoque.",
  fora: "Esse modelo não está cadastrado no estoque desse mostruário. Cadastre em Estoque primeiro.",
  cupom: "Cupom inválido ou desligado.",
};

const CANAIS: Canal[] = [...(Object.keys(PONTOS) as Ponto[]), "maos"];

export default async function Venda({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string; canal?: string }> }) {
  const email = await adminAtual();
  if (!email) redirect("/admin/login");
  const sp = await searchParams;
  const canal: Canal = CANAIS.includes(sp.canal as Canal) ? (sp.canal as Canal) : CANAIS[0];
  const est = await estoqueAtual(localDoCanal(canal));
  const ponto = canal !== "maos";
  // No mostruário só aparece o que está lá; em mãos, todos (com o disponível do central).
  const modelos = PRODUCTS.filter((p) => (ponto ? p.slug in est : true))
    .filter((p) => !(p.slug in est) || est[p.slug] > 0)
    .sort((a, b) => a.ordem - b.ordem);

  return (
    <>
      <AdminHeader email={email} atual="/admin/venda" />
      <main className="wrap adm" style={{ maxWidth: 720 }}>
        <h1 className="h2" style={{ margin: "0 0 8px" }}>Registrar venda presencial</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 18px" }}>
          Para venda feita no mostruário (ou em mãos) e paga fora do site: dinheiro, maquininha ou Pix direto na chave.
          Não passa pela entrega: o pedido já nasce <b>entregue</b>, baixa o estoque do local e entra nas vendas.
          Se o cliente comprou pelo celular no link do mostruário, <b>não precisa registrar</b>: já entra sozinho.
        </p>
        {sp.erro && <div className="form-err" role="alert">{ERROS[sp.erro] ?? "Não deu pra salvar."}</div>}
        {sp.ok && <div className="form-err" role="status" style={{ background: "rgba(252,212,8,.28)", color: "var(--ink)", borderColor: "transparent" }}>Venda {codigoPedido(Number(sp.ok))} registrada. Estoque atualizado.</div>}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "0 0 18px" }}>
          {CANAIS.map((c) => (
            <a key={c} href={`/admin/venda?canal=${c}`} className={`fchip ${c === canal ? "on" : ""}`} style={{ display: "inline-flex", alignItems: "center" }}>{nomeCanal(c)}</a>
          ))}
        </div>

        <form action={registrarVenda} style={{ display: "grid", gap: 14 }}>
          <input type="hidden" name="canal" value={canal} />
          <label style={{ display: "grid", gap: 6 }}>Modelo
            <select name="slug" required defaultValue="">
              <option value="" disabled>Escolha o modelo</option>
              {modelos.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {nomeCompleto(p)} · {brl(precoDe(p))}{p.slug in est ? ` · ${est[p.slug]} disponível` : " · sem controle de estoque"}
                </option>
              ))}
            </select>
          </label>
          {ponto && modelos.length === 0 && <small style={{ color: "var(--muted)" }}>Nenhum modelo com peça no {nomeCanal(canal)}. Cadastre em Estoque.</small>}
          <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr", gap: 10 }}>
            <label style={{ display: "grid", gap: 6 }}>Qtd<input name="qtd" type="number" min={1} max={20} defaultValue={1} /></label>
            <label style={{ display: "grid", gap: 6 }}>Pagamento
              <select name="metodo" required defaultValue="pix">
                <option value="pix">Pix</option>
                <option value="maquininha">Maquininha (cartão)</option>
                <option value="dinheiro">Dinheiro</option>
              </select>
            </label>
            <label style={{ display: "grid", gap: 6 }}>Cupom (opcional)<input name="cupom" placeholder="ex.: QUINTAL15" style={{ textTransform: "uppercase" }} /></label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <label style={{ display: "grid", gap: 6 }}>Nome do cliente (opcional)<input name="nome" /></label>
            <label style={{ display: "grid", gap: 6 }}>WhatsApp (opcional)<input name="telefone" inputMode="tel" /></label>
          </div>
          <button className="btn btn-ink" style={{ justifySelf: "start" }}>Registrar venda</button>
          <small style={{ color: "var(--muted)" }}>O valor é calculado pelo preço do site, com o cupom se houver. Errou? Mude o status do pedido para Cancelado na tela de Pedidos e o estoque volta.</small>
        </form>
      </main>
    </>
  );
}
