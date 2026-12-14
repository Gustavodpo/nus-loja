import { MODELOS_3D } from "@/data/modelos3d";
import Image from "next/image";
import Link from "next/link";
import { Hero3D, type HeroItem } from "@/components/Hero3D";
import { HeroCampanha } from "@/components/HeroCampanha";
import { CAMPANHA } from "@/config/campanha";
import { Icon, Sun } from "@/components/icons";
import { Rail } from "@/components/Rail";
import { COLECOES, STORE, type Colecao } from "@/config/store";
import { getProducts, ultimaLeva } from "@/lib/catalog";
import { brl } from "@/lib/format";
import { toView } from "@/lib/pricing";

/** Modelo de destaque (3D) de cada coleção na abertura. */
const DESTAQUE: Record<Colecao, string> = { solis: "solis-oval-caramelo", aurora: "aurora-hexagonal-azul", vanguard: "vanguard-preto", noir: "noir-quadrado-preto" };
/** Foto do card de cada coleção. */
const CAPA: Record<Colecao, string> = { solis: "/produtos/v4/solis-oval-caramelo.jpg", aurora: "/produtos/v4/aurora-hexagonal-azul.jpg", vanguard: "/produtos/v4/vanguard-preto-lateral.jpg", noir: "/produtos/v4/noir-quadrado-preto-lateral.jpg" };
const MAIS_PEDIDOS = ["solis-oval-caramelo", "vanguard-branco", "aurora-hexagonal-azul", "solis-oval-preto", "aurora-hexagonal-nude", "vanguard-preto", "aurora-retangular", "solis-borboleta"];
const FORMATOS: [string, string, string][] = [
  ["Oval", "solis-oval-preto", "Solis Oval"],
  ["Gatinho", "solis-gatinho", "Solis Gatinho"],
  ["Borboleta", "solis-borboleta", "Solis Borboleta"],
  ["Hexagonal", "aurora-hexagonal-nude", "Aurora Hexagonal"],
  ["Quadrado", "aurora-quadrado", "Aurora Quadrado"],
  ["Retangular", "aurora-retangular", "Aurora Retangular"],
  ["Máscara", "vanguard-branco", "Vanguard"],
]

export default async function Home() {
  const all = (await getProducts()).map(toView);
  const pick = (slugs: string[]) => slugs.map((s) => all.find((p) => p.slug === s)).filter((p) => !!p);
  const cols = Object.keys(COLECOES) as Colecao[];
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

      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><div><div className="eyebrow">Quatro coleções</div><h2 className="h2">Escolha a sua luz</h2></div></div>
          <div className="tiles">
            {cols.map((c) => {
              const k = COLECOES[c];
              return (
                <Link key={c} className="tile" href={`/colecao/${c}`}>
                  <Image src={CAPA[c]} alt={`Coleção ${k.nome}`} fill sizes="(min-width:900px) 33vw, 100vw" />
                  <div className="tile-top">
                    <span className={`chip ${k.linha === "esportivo" ? "dark" : ""}`}>{daColecao(c).length} {daColecao(c).length === 1 ? "modelo" : "modelos"}</span>
                    <span className="chip chip-y"><s className="de">{brl(k.precoDe)}</s>{brl(k.preco)}</span>
                  </div>
                  <div className="tile-txt">
                    <div><h3 className="display">{k.nome}</h3><p>{k.resumo}</p></div>
                    <span className="go"><Icon name="arrow" /></span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><Rail items={pick(MAIS_PEDIDOS)} eyebrow="Os mais pedidos" title="Pra começar" /></div>
      </section>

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
            {FORMATOS.map(([f, slug, ex]) => {
              const p = all.find((x) => x.slug === slug);
              return (
                <Link key={f} className="shape" href={`/colecao?formato=${encodeURIComponent(f)}`}>
                  <div className="shape-img">{p && <Image src={p.imagem} alt="" width={400} height={400} />}</div>
                  <b>{f}</b><span>{ex}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
