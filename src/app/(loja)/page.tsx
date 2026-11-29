import Image from "next/image";
import Link from "next/link";
import { Hero3D, type HeroItem } from "@/components/Hero3D";
import { Icon, Sun } from "@/components/icons";
import { Rail } from "@/components/Rail";
import { COLECOES, STORE, type Colecao } from "@/config/store";
import { getProducts } from "@/lib/catalog";
import { brl } from "@/lib/format";
import { toView } from "@/lib/pricing";

/** Modelo de destaque (3D) de cada coleção na abertura. */
const DESTAQUE: Record<Colecao, string> = { solis: "solis-4", aurora: "aurora-1", vanguard: "vanguard-2" };
/** Foto do card de cada coleção. */
const CAPA: Record<Colecao, string> = { solis: "/produtos/04-mel.jpg", aurora: "/produtos/06-mare.jpg", vanguard: "/produtos/08-pulse-preto-lateral.jpg" };
/** Fotos da campanha "Seja NUS!" (Solis 2 caramelo e Solis 3 preto). */
const CAMPANHA: [number, string, string][] = [
  [1, "solis-2", "Seja: Solis 2 e Solis 3 lado a lado em fundo escuro"],
  [2, "solis-2", "Seja NUS!: Solis 2 e Solis 3 em fundo claro"],
  [3, "solis-3", "Seja luz. Seja entrega. Seja NUS!"],
  [4, "solis-3", "Solis 3 preto sobre mármore escuro"],
  [5, "solis-3", "Solis 3 preto ao pôr do sol"],
  [6, "solis-3", "Solis 3 preto sobre concreto"],
];
const MAIS_PEDIDOS = ["solis-4", "vanguard-1", "aurora-1", "solis-3", "aurora-2", "vanguard-2", "aurora-5", "solis-1"];
const FORMATOS: [string, string, string][] = [
  ["Gatinho", "solis-1", "Solis 1 e 4"],
  ["Oval", "solis-2", "Solis 2 e 3"],
  ["Redondo", "aurora-1", "Aurora 1 e 2"],
  ["Hexagonal", "aurora-3", "Aurora 3"],
  ["Quadrado", "aurora-5", "Aurora 4 e 5"],
  ["Máscara", "vanguard-3", "Vanguard"],
];

export default async function Home() {
  const all = (await getProducts()).map(toView);
  const pick = (slugs: string[]) => slugs.map((s) => all.find((p) => p.slug === s)).filter((p) => !!p);
  const cols = Object.keys(COLECOES) as Colecao[];
  const daColecao = (c: Colecao) => all.filter((p) => p.colecao === c);
  const hero: HeroItem[] = cols.flatMap((c) => {
    const p = all.find((x) => x.slug === DESTAQUE[c]) ?? daColecao(c)[0];
    return p ? [{ colecao: c, p, total: daColecao(c).length }] : [];
  });

  return (
    <>
      <Hero3D items={hero} />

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

      <section className="camp">
        <div className="wrap">
          <div className="camp-head">
            <div>
              <div className="eyebrow">Campanha</div>
              <h2 className="display">Seja <em>NUS!</em></h2>
            </div>
            <p>Solis 2 e Solis 3, os ovais que abrem a campanha. No mármore, no concreto e no pôr do sol.</p>
          </div>
        </div>
        <div className="camp-rail">
          {CAMPANHA.map(([n, slug, alt]) => (
            <Link key={n} href={`/produto/${slug}`} className="camp-item">
              <Image src={`/campanha/seja-nus-${n}.jpg`} alt={alt} fill sizes="(min-width:1200px) 17vw, (min-width:760px) 30vw, 72vw" />
            </Link>
          ))}
        </div>
        <div className="wrap camp-ctas">
          <Link href="/produto/solis-2" className="btn btn-sun">Ver Solis 2 <Icon name="arrow" /></Link>
          <Link href="/produto/solis-3" className="btn btn-ghost">Ver Solis 3</Link>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head"><div><div className="eyebrow">Três coleções</div><h2 className="h2">Escolha a sua luz</h2></div></div>
          <div className="tiles tiles-3">
            {cols.map((c) => {
              const k = COLECOES[c];
              return (
                <Link key={c} className="tile" href={`/colecao/${c}`}>
                  <Image src={CAPA[c]} alt={`Coleção ${k.nome}`} fill sizes="(min-width:900px) 33vw, 100vw" />
                  <div className="tile-top">
                    <span className={`chip ${k.linha === "esportivo" ? "dark" : ""}`}>{daColecao(c).length} modelos</span>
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
