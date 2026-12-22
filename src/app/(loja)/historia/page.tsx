import { Playfair_Display } from "next/font/google";
import Link from "next/link";
import { STORE } from "@/config/store";
import { env } from "@/lib/env";
import { textoIndicacao } from "@/lib/indicacao";
import { CopiarLink } from "./CopiarLink";
import { Reveal } from "./Reveal";
import "./historia.css";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-playfair" });

export const metadata = {
  title: "Nossa história",
  description: "NUS: porque Jesus se entregou por inteiro por nós. SUN: porque o sol é fonte de vida e luz.",
};

export default function Page() {
  const url = env.siteUrl.replace(/\/$/, "") + "/historia";
  return (
    <div className={`hx ${playfair.variable}`}>
      <section className="cover" id="capa" aria-labelledby="capa-titulo">
        <span className="logo cover-logo" role="img" aria-label="NUS" />
        <p className="cover-sub">Primeiros NUS</p>
        <h1 className="cover-title" id="capa-titulo">Você faz parte de algo maior!</h1>
        <p className="cover-text">Quero compartilhar algo muito especial com você.</p>
        <span className="scroll-cue" aria-hidden="true"></span>
      </section>
      <Reveal className="section" id="historia" aria-labelledby="historia-titulo">
        <p className="section-title" id="historia-titulo">A HISTÓRIA</p>
        <h2 className="section-highlight">Nasceu no coração. <span className="accent-mark">Em 2019.</span></h2>
        <p className="lead">Este projeto ficou anos sendo imaginado antes de sair do papel. Não é marca inventada ontem: é uma ideia que amadureceu com tempo, convicção e verdade. Ela tem um nome curto e forte: NUS.</p>
      </Reveal>
      <Reveal className="section" id="nome" aria-labelledby="nome-titulo">
        <p className="nome-eyebrow" id="nome-titulo">O NOME</p>
        <h2 className="nome-title"><span>Duas ideias.</span><span className="nome-hl">Uma essência.</span></h2>
        <article className="name-block nus">
          <h3 className="word word-wrap">NUS</h3>
          <p className="desc desc-wrap">Quando Jesus veio na terra, ele entregou tudo por nós, ficou literalmente Nu.</p>
        </article>
        <hr className="name-divider" />
        <article className="name-block invertido">
          <p className="desc desc-wrap">O sol é a energia mais forte, só existe vida por causa dele.</p>
          <h3 className="word word-wrap">SUN</h3>
        </article>
        <p className="name-closing">Duas palavras. Uma entrega.</p>
      </Reveal>
      <Reveal className="section" id="proposito" aria-labelledby="proposito-titulo">
        <p className="section-title" id="proposito-titulo">O PROPÓSITO</p>
        <h2 className="section-highlight">Começamos pelos óculos. Mas vai muito além.</h2>
        <div className="purpose-list">
          <p>Toda grande história começa com um propósito. A nossa começou com um sonho: construir algo que fosse além de uma marca.</p>
          <p>A NUS nasceu de uma inspiração que carregamos em nossa essência: a entrega de Jesus por nós. Um amor tão grande que nos ensina que viver também é se entregar por algo maior.</p>
          <p>Unimos esses significados em uma só essência: ser luz e viver com propósito.</p>
          <p>Acreditamos que uma marca pode fazer mais do que criar produtos. Pode gerar oportunidades, transformar vidas e deixar marcas positivas no mundo.</p>
          <p>Hoje, você não está apenas levando um produto NUS. Está fazendo parte de uma história que queremos construir com você.</p>
        </div>
        <div className="purpose-box">
          <p>Cada item comprado, parte dos lucros retornam para o próximo, com objetivos claros de ajudá-los. Seja luz, seja entrega, seja NUS! Participe de algo que nasceu para impactar vidas.</p>
        </div>
      </Reveal>
      <Reveal id="convite" aria-labelledby="convite-titulo">
        <div className="convite-inner">
          <p className="invite-label">O CONVITE</p>
          <h2 className="invite-title" id="convite-titulo">Estou escolhendo um grupo pequeno.</h2>
          <ul className="invite-lines">
            <li>Uma seleção de amigos que acreditam no projeto desde o começo.</li>
            <li>Você escolhe o modelo e chega em até 15 dias.</li>
            <li>Mais do que comprar, você faz parte do primeiro capítulo.</li>
          </ul>
          <p className="invite-question">Você topa fazer parte dessa história com a gente?</p>
          <Link className="invite-btn" href="/colecao">VER OS MODELOS</Link>
          <p className="invite-support">Modelos disponíveis no site. Escolha o seu e peça pelo WhatsApp.</p>
        </div>
      </Reveal>
      <Reveal id="corrente" aria-labelledby="corrente-titulo">
        <div className="chain-section">
          <p className="section-title" id="corrente-titulo">A CORRENTE</p>
          <h2 className="section-highlight">Indique 5 amigos.</h2>
          <p className="lead">Essa história só cresce se chegar em mais gente. Escolha cinco amigos que acreditariam nisso também.</p>
          <div className="btn-row">
            <a className="chain-btn-primary" id="btnIndicar" href={`https://wa.me/?text=${encodeURIComponent(textoIndicacao(url))}`} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="#111111"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.150l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.98-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29z"/></svg>
              INDICAR 5 AMIGOS
            </a>
            <CopiarLink url={url} />
          </div>
        </div>
      </Reveal>
      <Reveal className="closing" aria-label="Fechamento">
        <div className="closing-main">
          <p className="closing-phrase">Seja luz. Seja entrega. Seja Nus!</p>
        </div>
        <div className="closing-footer">
          <p>Primeiros NUS • 2019</p>
          <a href={`https://www.instagram.com/${STORE.instagram}/`} target="_blank" rel="noopener noreferrer">@{STORE.instagram}</a>
        </div>
      </Reveal>
    </div>
  );
}
