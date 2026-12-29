import Link from "next/link";
import { ContadorVidas } from "@/components/ContadorVidas";
import { Icon } from "@/components/icons";
import { VideoAcao } from "@/components/VideoAcao";
import { STORE } from "@/config/store";
import { acoesPublicadas, mesPorExtenso, totalImpacto } from "@/lib/impacto";

export const metadata = {
  title: "Vidas impactadas",
  description: "As ações sociais da NUS e quantas vidas já foram impactadas. Parte dos lucros de cada óculos vai para quem precisa.",
};

export default async function Impacto() {
  const acoes = await acoesPublicadas();
  const { pessoas, maisDe } = totalImpacto(acoes);

  return (
    <>
      <section className="imp-hero">
        <div className="wrap">
          <h1 className="eyebrow">Projeto NUS · Vidas impactadas</h1>
          <ContadorVidas total={pessoas} maisDe={maisDe} />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Nossas ações</div>
              <h2 className="h2">Ser luz é uma escolha <span className="serif">que se transforma em atitudes.</span></h2>
            </div>
          </div>
          <div className="acoes">
            {acoes.map((a, i) => (
              <article key={a.slug} id={a.slug} className="acao">
                <VideoAcao titulo={a.titulo} capa={a.capa_url} video={a.video_url} previa={a.previa_url} />
                <div className="acao-txt">
                  <div className="eyebrow">Ação {String(acoes.length - i).padStart(2, "0")} · {mesPorExtenso(a.mes)}</div>
                  <h3 className="h2">{a.titulo}</h3>
                  <p className="acao-n"><b className="display">{a.mais_de && "+"}{a.pessoas.toLocaleString("pt-BR")}</b> {a.publico}</p>
                  <p>{a.resumo}</p>
                  {a.entregas.length > 0 && <ul>{a.entregas.map((e) => <li key={e}>{e}</li>)}</ul>}
                  {(a.local || a.parceiro) && (
                    <dl>
                      {a.local && <div><dt>Onde</dt><dd>{a.local}</dd></div>}
                      {a.parceiro && (
                        <div>
                          <dt>Com quem</dt>
                          <dd>
                            {a.parceiro_instagram
                              ? <a href={`https://www.instagram.com/${a.parceiro_instagram}/`} target="_blank" rel="noopener noreferrer">{a.parceiro}</a>
                              : a.parceiro}
                          </dd>
                        </div>
                      )}
                    </dl>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="imp-fim">
        <div className="wrap">
          <h2 className="h2">Crescer também é <span className="serif">compartilhar nossas conquistas.</span></h2>
          <p>Parte dos lucros de cada óculos vai para o próximo. Quando você escolhe um NUS, ajuda a acender os próximos sóis.</p>
          <Link href="/colecao" className="btn btn-ink">Ver os modelos <Icon name="arrow" /></Link>
          <p className="story-kicker">{STORE.assinatura}</p>
        </div>
      </section>
    </>
  );
}
