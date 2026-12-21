"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { STORE, valorPix } from "@/config/store";
import { brl, onlyDigits } from "@/lib/format";
import type { ProductView } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { Icon } from "./icons";

/* máscaras simples */
const mCpf = (v: string) => onlyDigits(v).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const mTel = (v: string) => { const d = onlyDigits(v).slice(0, 11); return d.length <= 10 ? d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2") : d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2"); };
const mCep = (v: string) => onlyDigits(v).slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
const mCard = (v: string) => onlyDigits(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
const mVal = (v: string) => onlyDigits(v).slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2");

type F = Record<string, string>;

/**
 * Compra no mostruário (retirada na hora): o modelo vem fixo da página do
 * mostruário, não da sacola, e não há endereço nem entrega.
 */
export type Retirada = { ponto: string; nome: string; texto: string; voltar: string };

export function Checkout({ retirada, itensFixos }: { retirada?: Retirada; itensFixos?: { p: ProductView; qtd: number }[] } = {}) {
  const cart = useCart();
  const itens = itensFixos ?? cart.itens;
  const subtotal = itensFixos ? itensFixos.reduce((a, i) => a + i.p.preco * i.qtd, 0) : cart.subtotal;
  const clear = itensFixos ? () => {} : cart.clear;
  const router = useRouter();
  const [f, setF] = useState<F>({});
  const [metodo, setMetodo] = useState<"pix" | "cartao">("pix");
  const [parcelas, setParcelas] = useState(1);
  const [cepMsg, setCepMsg] = useState<React.ReactNode>("Frete grátis pra qualquer CEP do Brasil.");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [cupomTxt, setCupomTxt] = useState("");
  const [cupom, setCupom] = useState<{ codigo: string; pct: number } | null>(null);
  const [cupomMsg, setCupomMsg] = useState<string | null>(null);
  const [cupomCarregando, setCupomCarregando] = useState(false);

  const set = (k: string, mask?: (v: string) => string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((s) => ({ ...s, [k]: mask ? mask(e.target.value) : e.target.value }));
  const field = (id: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, mask?: (v: string) => string) => (
    <div className={`field ${f[id] ? "filled" : ""}`}>
      <input id={id} value={f[id] ?? ""} onChange={set(id, mask)} {...props} />
      <label htmlFor={id}>{label}</label>
    </div>
  );

  const buscaCep = async (cep: string) => {
    if (cep.length !== 8) return;
    setCepMsg("Buscando endereço…");
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const j = await r.json();
      if (j.erro) throw new Error();
      setF((s) => ({ ...s, rua: j.logradouro || s.rua || "", bairro: j.bairro || s.bairro || "", cidade: j.localidade, uf: j.uf }));
      setCepMsg(<><b>{j.localidade}/{j.uf}</b> · frete grátis, envio pelos Correios.</>);
      document.getElementById("num")?.focus();
    } catch {
      setCepMsg("Não achamos esse CEP. Preencha o endereço manualmente.");
    }
  };

  const totalPix = valorPix(subtotal);
  const base = metodo === "pix" ? totalPix : subtotal;
  const total = cupom ? Math.round(base * (1 - cupom.pct / 100) * 100) / 100 : base;

  const aplicarCupom = async () => {
    const codigo = cupomTxt.trim();
    if (!codigo) return;
    setCupomCarregando(true);
    setCupomMsg(null);
    try {
      const r = await fetch("/api/cupom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo, cpf: f.cpf ?? "" }),
      });
      const j = await r.json();
      if (!r.ok) { setCupom(null); setCupomMsg(j.erro ?? "Cupom inválido"); }
      else { setCupom({ codigo: j.codigo, pct: j.pct }); setCupomTxt(j.codigo); }
    } catch {
      setCupomMsg("Sem conexão. Tente de novo.");
    }
    setCupomCarregando(false);
  };

  if (!itens.length) {
    return (
      <main className="view wrap ck" style={{ display: "block" }}>
        <h1 className="display">Sua sacola está vazia</h1>
        <p style={{ color: "var(--muted)" }}>Escolha um modelo antes de finalizar.</p>
        <Link href={retirada?.voltar ?? "/colecao"} className="btn btn-ink">Ver modelos <Icon name="arrow" /></Link>
      </main>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    if (process.env.NEXT_PUBLIC_PREVIEW === "1") {
      // Prévia estática (sem servidor): simula o pedido no navegador.
      if (!f.em || !f.nm || !f.cpf || (!retirada && (!f.cep || !f.num))) {
        setErro("Preencha e-mail, nome, CPF, CEP e número (é uma prévia, pode inventar).");
        setEnviando(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (metodo === "cartao" && onlyDigits(f.cc ?? "").endsWith("0000")) {
        setErro("Cartão recusado (simulação: final 0000).");
        setEnviando(false);
        return;
      }
      try {
        localStorage.setItem("nus-preview-pedido", JSON.stringify({
          numero: Math.floor(Math.random() * 900) + 100, metodo, total, parcelas,
          itens: itens.map((i) => ({ nome: i.p.nomeCompleto, qtd: i.qtd, preco: i.p.preco })),
          pago: metodo === "cartao", criado: new Date().toISOString(),
        }));
      } catch { /* sem storage */ }
      clear();
      router.push("/pedido-preview/");
      return;
    }
    try {
      const [mm, aa] = (f.ccv ?? "").split("/");
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itens: itens.map((i) => ({ slug: i.p.slug, qtd: i.qtd })),
          cliente: { nome: f.nm ?? "", email: f.em ?? "", telefone: f.tel ?? "", cpf: f.cpf ?? "" },
          ...(retirada
            ? { retirada: retirada.ponto, cobranca: metodo === "cartao" ? { cep: f.cep ?? "", numero: f.num ?? "" } : undefined }
            : { endereco: { cep: f.cep ?? "", rua: f.rua ?? "", numero: f.num ?? "", complemento: f.comp, bairro: f.bairro ?? "", cidade: f.cidade ?? "", uf: f.uf ?? "" } }),
          metodo,
          parcelas,
          cupom: cupom?.codigo,
          cartao: metodo === "cartao" ? { nomeImpresso: f.ccn ?? "", numero: f.cc ?? "", validade: mm && aa ? `${mm}/${aa}` : "", cvv: f.cvv ?? "" } : undefined,
        }),
      });
      const j = await res.json();
      if (!res.ok) {
        if (j.cupomInvalido) { setCupom(null); setCupomMsg(j.erro); }
        setErro(j.erro ?? "Não foi possível finalizar.");
        setEnviando(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      clear();
      router.push(`/pedido/${j.pedido}`);
    } catch {
      setErro("Sem conexão. Tente de novo.");
      setEnviando(false);
    }
  };

  return (
    <main className="view wrap ck">
      <form onSubmit={submit} noValidate>
        <div className="steps"><span className="on">{retirada ? "Modelo" : "Sacola"}</span>·<span className="on">{retirada ? "Seus dados" : "Dados e entrega"}</span>·<span className="on">Pagamento</span>·<span>Confirmação</span></div>
        <h1 className="display">Finalizar</h1>
        <p style={{ color: "var(--muted)", margin: "0 0 30px" }}>Uma página só. Leva menos de um minuto.</p>
        {erro && <div className="form-err" role="alert">{erro}</div>}

        <fieldset className="fs">
          <legend><i>1</i>Contato</legend>
          <div className="row c2">
            {field("em", "E-mail", { type: "email", placeholder: "voce@email.com", autoComplete: "email" })}
            {field("tel", "WhatsApp", { inputMode: "tel", placeholder: "(62) 90000-0000", autoComplete: "tel" }, mTel)}
          </div>
          <div className="row c2">
            {field("nm", "Nome completo", { placeholder: "Nome e sobrenome", autoComplete: "name" })}
            {field("cpf", "CPF (pra nota e rastreio)", { inputMode: "numeric", placeholder: "000.000.000-00" }, mCpf)}
          </div>
        </fieldset>

        {retirada ? (
        <fieldset className="fs">
          <legend><i>2</i>Retirada</legend>
          <div className="paybox"><div><b>{retirada.texto}.</b> Sem frete e sem espera: assim que o pagamento for aprovado, mostre a tela de confirmação ao vendedor e leve o seu óculos.</div></div>
        </fieldset>
        ) : (
        <fieldset className="fs">
          <legend><i>2</i>Entrega</legend>
          <div className={`field ${f.cep ? "filled" : ""}`}>
            <input id="cep" inputMode="numeric" placeholder="Digite 8 números e o endereço aparece" autoComplete="postal-code" value={f.cep ?? ""}
              onChange={(e) => { const v = mCep(e.target.value); setF((s) => ({ ...s, cep: v })); buscaCep(onlyDigits(v)); }} />
            <label htmlFor="cep">CEP</label>
          </div>
          <div className="cep-note">{cepMsg}</div>
          <div className="row c3">
            {field("rua", "Endereço", { placeholder: "Rua, avenida", autoComplete: "address-line1" })}
            {field("num", "Número", { placeholder: "123" })}
            {field("comp", "Complemento", { placeholder: "Apto, bloco" })}
          </div>
          <div className="row c3">
            {field("bairro", "Bairro", { placeholder: "Bairro" })}
            {field("cidade", "Cidade", { placeholder: "Cidade", autoComplete: "address-level2" })}
            {field("uf", "UF", { placeholder: "GO", maxLength: 2, autoComplete: "address-level1" }, (v) => v.toUpperCase())}
          </div>
        </fieldset>
        )}

        <fieldset className="fs">
          <legend><i>3</i>Pagamento</legend>
          <div className="paytabs" role="tablist">
            <button type="button" className={`paytab ${metodo === "pix" ? "on" : ""}`} role="tab" aria-selected={metodo === "pix"} onClick={() => setMetodo("pix")}>
              <b><Icon name="pix" />Pix</b>
              <span>{STORE.descontoPixPct > 0 ? `${STORE.descontoPixPct}% off · aprovação na hora` : "Aprovação na hora"}</span>
            </button>
            <button type="button" className={`paytab ${metodo === "cartao" ? "on" : ""}`} role="tab" aria-selected={metodo === "cartao"} onClick={() => setMetodo("cartao")}>
              <b><Icon name="card" />Cartão</b>
              <span>{STORE.parcelasMax > 1 ? `Até ${STORE.parcelasMax}x sem juros` : "À vista"}</span>
            </button>
          </div>
          {metodo === "pix" ? (
            <div className="paybox"><div><b>Como funciona:</b> ao confirmar, aparece o QR code e o código copia e cola. O pedido é aprovado assim que o Pix cai.</div></div>
          ) : (
            <div className="paybox" style={{ padding: 16 }}>
              {field("cc", "Número do cartão", { inputMode: "numeric", placeholder: "0000 0000 0000 0000", autoComplete: "cc-number" }, mCard)}
              {field("ccn", "Nome impresso", { placeholder: "Como está no cartão", autoComplete: "cc-name" }, (v) => v.toUpperCase())}
              <div className="row c2">
                {field("ccv", "Validade", { inputMode: "numeric", placeholder: "MM/AA", autoComplete: "cc-exp" }, mVal)}
                {field("cvv", "CVV", { inputMode: "numeric", placeholder: "123", autoComplete: "cc-csc", maxLength: 4 }, (v) => onlyDigits(v))}
              </div>
              {retirada && (
                <div className="row c2">
                  {field("cep", "CEP do titular do cartão", { inputMode: "numeric", placeholder: "00000-000", autoComplete: "postal-code" }, mCep)}
                  {field("num", "Número do endereço", { placeholder: "123" })}
                </div>
              )}
              {STORE.parcelasMax > 1 && (
                <div className="field">
                  <select id="parc" value={parcelas} onChange={(e) => setParcelas(+e.target.value)}>
                    {Array.from({ length: STORE.parcelasMax }, (_, k) => k + 1).map((n) => (
                      <option key={n} value={n}>{n}x de {brl(total / n)} sem juros</option>
                    ))}
                  </select>
                  <label htmlFor="parc">Parcelas</label>
                </div>
              )}
            </div>
          )}
        </fieldset>

        <button className="btn btn-ink block" style={{ height: 60, fontSize: 16 }} disabled={enviando}>
          {enviando ? "Processando…" : metodo === "pix" ? `Gerar Pix de ${brl(total)}` : `Pagar ${brl(total)}`} <Icon name="arrow" />
        </button>
        <div className="asaas"><Icon name="lock" />Pagamento processado pela Asaas. A NUS não guarda dados do seu cartão.</div>
      </form>

      <aside className="summary">
        <h3>Seu pedido</h3>
        <div>
          {itens.map(({ p, qtd }) => (
            <div className="li" key={p.slug}>
              <div className="li-img"><span className="q">{qtd}</span><Image src={p.imagem} alt="" fill sizes="72px" /></div>
              <div><b>{p.nomeCompleto}</b><small>{p.formato} · {p.armacao}</small></div>
              <span className="price">{brl(p.preco * qtd)}</span>
            </div>
          ))}
        </div>
        <div className="cupom">
          {cupom ? (
            <div className="cupom-ok">
              <span><b>{cupom.codigo}</b> aplicado · {cupom.pct.toLocaleString("pt-BR")}% off</span>
              <button type="button" onClick={() => { setCupom(null); setCupomTxt(""); }}>Remover</button>
            </div>
          ) : (
            <div className="cupom-row">
              <input
                aria-label="Cupom de desconto"
                placeholder="Cupom de desconto"
                value={cupomTxt}
                onChange={(e) => { setCupomTxt(e.target.value.toUpperCase()); setCupomMsg(null); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); aplicarCupom(); } }}
              />
              <button type="button" className="btn btn-ink" onClick={aplicarCupom} disabled={cupomCarregando || !cupomTxt.trim()}>
                {cupomCarregando ? "…" : "Aplicar"}
              </button>
            </div>
          )}
          {cupomMsg && <small className="cupom-err">{cupomMsg}</small>}
        </div>
        <div className="sum-row"><span>Subtotal</span><span className="price">{brl(subtotal)}</span></div>
        <div className="sum-row"><span>{retirada ? "Retirada" : "Frete"}</span><span className="ok">{retirada ? "Na hora" : "Grátis"}</span></div>
        {metodo === "pix" && totalPix < subtotal && (
          <div className="sum-row"><span>Desconto Pix ({STORE.descontoPixPct}%)</span><span className="ok">−{brl(subtotal - totalPix)}</span></div>
        )}
        {cupom && (
          <div className="sum-row"><span>Cupom {cupom.codigo} ({cupom.pct.toLocaleString("pt-BR")}%)</span><span className="ok">−{brl(base - total)}</span></div>
        )}
        <div className="sum-row total"><span>Total</span><span className="price">{brl(total)}</span></div>
        <div className="ship" style={{ background: "var(--sand)" }}>
          {retirada ? (
            <div className="ship-row"><Icon name="check" /><div><b>Você leva agora</b><span>{retirada.texto}.</span></div></div>
          ) : (
            <div className="ship-row"><Icon name="truck" /><div><b>Chega pelos Correios</b><span>Em até {STORE.prazoEntregaDias} dias. Você recebe o rastreio por e-mail e WhatsApp assim que postarmos.</span></div></div>
          )}
        </div>
      </aside>
    </main>
  );
}
