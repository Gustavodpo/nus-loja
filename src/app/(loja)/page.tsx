import { MODELOS_3D } from "@/data/modelos3d";
import Image from "next/image";
import Link from "next/link";
import { ContadorVidas } from "@/components/ContadorVidas";
import { Hero3D, type HeroItem } from "@/components/Hero3D";
import { HeroCampanha } from "@/components/HeroCampanha";
import { CAMPANHA } from "@/config/campanha";
import { Icon, Sun } from "@/components/icons";
import { PreviaAcao } from "@/components/PreviaAcao";
import { Rail } from "@/components/Rail";
import { Vitrine } from "@/components/Vitrine";
import { COLECOES, STORE, type Colecao } from "@/config/store";
import { FORMATOS } from "@/data/products";
import { getProducts, ultimaLeva } from "@/lib/catalog";
import { acoesPublicadas, totalImpacto } from "@/lib/impacto";
import { toView } from "@/lib/pricing";

/** Modelo de destaque (3D) de cada coleção na abertura. */
const DESTAQUE: Record<Colecao, string> = { solis: "solis-oval-caramelo", aurora: "aurora-hexagonal-azul", vanguard: "vanguard-preto", noir: "noir-quadrado-preto" };
const MAIS_PEDIDOS = ["solis-oval-caramelo", "vanguard-branco", "aurora-hexagonal-azul", "solis-oval-preto", "aurora-hexagonal-nude", "vanguard-preto", "aurora-retangular", "solis-borboleta"];

export default async function Home() {
  const all = (await getProducts()).map(toView);
  const acoes = await acoesPublicadas();
  const impacto = totalImpacto(acoes);
  const pick = (slugs: string[]) => slugs.map((s) => all.find((p) => p.slug === s)).filter((p) => !!p);
  const cols = Object.keys(COLECOES) as Colecao[];
  // Só os que dá pra comprar agora; se sobrarem poucos, a faixa some.
  // "Por formato": só formatos com algum óculos disponível, com a foto de um deles.
  const disponiveis = all.filter((p) => p.estoque !== 0);
  const formatos = FORMATOS.flatMap((f) => {
    const lista = disponiveis.filter((p) => p.formato === f);
    return lista.length ? [{ f, p: lista[0], n: lista.length }] : [];
  });
  const maisPedidos = pick(MAIS_PEDIDOS).filter((p) => p.estoque !== 0);
  const daColecao = (c: Colecao) => all.filter((p) => p.colecao === c);
  const hero: HeroItem[] = cols.flatMap((c) => {
    const p = all.find((x) => x.slug === DESTAQUE[c]) ?? daColecao(c)[0];
    // A abertura 3D só mostra coleções cujo destaque tem modelo 3D.
    return p && MODELOS_3D[p.slug] ? [{ colecao: c, p, total: daColecao(c).length }] : [];
  });

  return (
    <>
      {/* Abertura: campanha ligada em src/config/campanha.ts; desligada, volta o 3D. */}
      {CAMPANHA.ativa ? <HeroCampanha c={CAMPANHA} novos={ultimaLeva(all).length} /> : <Hero3D items={hero} />}

      <section className="hist" id="historia">
        <div className="wrap hist-grid">
          <div className="hist-lead">
            <div className="eyebrow">A nossa história</div>
            <b className="hist-year display">2019</b>
            <h2 className="h2">Nasceu no coração. <span className="serif">Amadureceu com calma.</span></h2>
            <p>A NUS é uma ideia que nasceu em 2019 e foi amadurecendo até sair do papel: uma marca de óculos com propósito. Começamos pelos óculos, mas vai muito além.</p>
            <Link href="/historia" className="btn btn-ink">Conheça a história <Icon name="arrow" /></Link>
          </div>
          <div className="hist-cards">
            <div className="hist-card">
              <b className="display">NUS</b>
              <p>Porque Jesus se entregou por inteiro por nós, sem guardar nada para si.</p>
            </div>
            <div className="hist-card y">
              <b className="display">SUN <Sun /></b>
              <p>Porque o sol é fonte de vida e luz.</p>
            </div>
            <div className="hist-card ink">
              <b className="display">❤</b>
              <p>Parte dos lucros de cada óculos vai para instituições de caridade.</p>
            </div>
          </div>
        </div>
        <p className="hist-sign wrap">{STORE.assinatura}</p>
      </section>

      {acoes.length > 0 && <section className="imp-home">
        <div className="wrap">
          <div>
            <div className="eyebrow">Projeto NUS</div>
            <ContadorVidas total={impacto.pessoas} maisDe={impacto.maisDe} legenda={false} />
            <Link href="/impacto" className="btn btn-sun">Veja as ações <Icon name="arrow" /></Link>
          </div>
          <Link href={`/impacto#${acoes[0].slug}`} className="imp-home-foto">
            <Image src={acoes[0].capa_url} alt="" fill sizes="(min-width:900px) 480px, 92vw" unoptimized={acoes[0].capa_url.startsWith("http")} />
            {acoes[0].previa_url && <PreviaAcao src={acoes[0].previa_url} />}
            <span>Última ação<b>{acoes[0].titulo}</b></span>
          </Link>
        </div>
      </section>}

      <section className="sec">
        <div className="wrap"><Vitrine items={all} /></div>
      </section>

      {maisPedidos.length >= 3 && <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><Rail items={maisPedidos} eyebrow="Os mais pedidos" title="Pra começar" /></div>
      </section>}

      <section className="props">
        <div className="wrap">
          <div className="prop"><b>Frete grátis</b><span>Já está no preço. Sem calculadora, sem surpresa no fim.</span></div>
          <div className="prop"><b>Pix ou cartão</b><span>Pagamento na hora, direto no site.</span></div>
          <div className="prop"><b>Até {STORE.prazoEntregaDias} dias</b><span>Pelos Correios, saindo de {STORE.origemEnvio}, com rastreio.</span></div>
          <div className="prop"><b>Compra com propósito</b><span>Parte dos lucros vai pra instituições de caridade.</span></div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><div><div className="eyebrow">Ache o seu</div><h2 className="h2">Por formato</h2></div></div>
          <div className="shapes">
            {formatos.map(({ f, p, n }) => (
              <Link key={f} className="shape" href={`/colecao?formato=${encodeURIComponent(f)}`}>
                <div className="shape-img"><Image src={p.imagem} alt="" width={400} height={400} /></div>
                <b>{f}</b><span>{n} {n === 1 ? "modelo" : "modelos"}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
