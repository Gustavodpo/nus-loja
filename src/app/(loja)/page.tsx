import Image from "next/image";
import Link from "next/link";
import { HeroStage } from "@/components/Hero";
import { Icon, Sun } from "@/components/icons";
import { Rail } from "@/components/Rail";
import { precoDaLinha, STORE } from "@/config/store";
import { getProducts } from "@/lib/catalog";
import { brl } from "@/lib/format";
import { toView } from "@/lib/pricing";

/** Ordem de destaque na home. Slugs que não existirem são ignorados. */
const HERO = ["diva", "mare", "hexa", "mel"];
const MAIS_PEDIDOS = ["diva", "pulse-neon", "mare", "noite", "ambar", "pulse-preto", "cristal"];
const FORMATOS: [string, string, string][] = [
  ["Gatinho", "ambar", "Diva, Âmbar"],
  ["Oval", "mel", "Noite, Mel"],
  ["Redondo", "mare", "Maré"],
  ["Hexagonal", "hexa", "Hexa"],
  ["Quadrado", "cristal", "Cristal"],
  ["Máscara", "pulse-grafite", "Linha Pulse"],
];

export default async function Home() {
  const all = (await getProducts()).map(toView);
  const pick = (slugs: string[]) => slugs.map((s) => all.find((p) => p.slug === s)).filter((p) => !!p);
  const casual = all.filter((p) => p.linha === "casual");
  const esportivo = all.filter((p) => p.linha === "esportivo");
  const pc = precoDaLinha("casual"), pe = precoDaLinha("esportivo");
  const precoTexto = pc === pe ? `Todos a ${brl(pc)}.` : `Casual a ${brl(pc)}, esportivo a ${brl(pe)}.`;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Coleção 2026 · {all.length} modelos</span>
            <h1 className="display">
              Feito pra <span className="serif">dias</span> de sol<Sun />
            </h1>
            <p>Óculos de sol com propósito: parte dos lucros vai pra caridade. Frete grátis pra qualquer canto do Brasil. {precoTexto}</p>
            <div className="hero-ctas">
              <Link href="/colecao/casual" className="btn btn-ink">Ver casual <Icon name="arrow" /></Link>
              <Link href="/colecao/esportivo" className="btn btn-line">Linha esportiva</Link>
            </div>
            <div className="hero-meta">
              <span><Icon name="truck" />Frete grátis</span>
              <span><Icon name="pix" />Pix ou cartão</span>
              <span><Icon name="swap" />{STORE.diasTroca} dias pra trocar</span>
            </div>
          </div>
          <HeroStage items={pick(HERO)} />
        </div>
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
          <div className="sec-head"><div><div className="eyebrow">Duas linhas</div><h2 className="h2">Escolha seu ritmo</h2></div></div>
          <div className="tiles">
            <Link className="tile" href="/colecao/casual">
              <Image src="/produtos/04-mel.jpg" alt="Óculos Mel, linha casual" fill sizes="(min-width:760px) 50vw, 100vw" />
              <div className="tile-top"><span className="chip">{casual.length} modelos</span><span className="chip chip-y">{brl(pc)}</span></div>
              <div className="tile-txt">
                <div><h3 className="display">Casual</h3><p>Acetato, cores de verdade e formatos que valem o dia todo.</p></div>
                <span className="go"><Icon name="arrow" /></span>
              </div>
            </Link>
            <Link className="tile" href="/colecao/esportivo">
              <Image src="/produtos/08-pulse-preto-lateral.jpg" alt="Óculos Pulse Preto, linha esportiva" fill sizes="(min-width:760px) 50vw, 100vw" />
              <div className="tile-top"><span className="chip dark">{esportivo.length} cores</span><span className="chip chip-y">{brl(pe)}</span></div>
              <div className="tile-txt">
                <div><h3 className="display">Esportivo</h3><p>Pulse: máscara de lente única pra pedalar, correr e treinar.</p></div>
                <span className="go"><Icon name="arrow" /></span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap"><Rail items={pick(MAIS_PEDIDOS)} eyebrow="Os mais pedidos" title="Pra começar" /></div>
      </section>

      <section className="mani">
        <Sun className="bigsun" />
        <div className="wrap">
          <div className="eyebrow" style={{ color: "#7E776B" }}>NUS · SUN</div>
          <h2 className="display">Duas palavras.<br /><em>Uma entrega.</em></h2>
          <p>NUS, porque Jesus se entregou por inteiro por nós, sem guardar nada para si. SUN, porque o sol é fonte de vida e luz. Começamos pelos óculos, e parte dos lucros vai para instituições de caridade.</p>
          <div className="hero-ctas"><Link href="/historia" className="btn btn-sun">Conheça a história <Icon name="arrow" /></Link></div>
          <div className="facts">
            <div><b>2019</b><span>quando tudo começou</span></div>
            <div><b>R$ 0</b><span>de frete, sempre</span></div>
            <div><b>❤</b><span>parte do lucro vai pra caridade</span></div>
          </div>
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
