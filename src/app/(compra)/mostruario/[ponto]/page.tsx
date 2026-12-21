import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PONTOS, ehPonto } from "@/config/pontos";
import { STORE } from "@/config/store";
import { getProductsPonto } from "@/lib/catalog";
import { brl } from "@/lib/format";
import { toView } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mostruário", robots: { index: false } };

/**
 * Página do mostruário (QR/NFC "Comprar aqui"): mostra só os modelos que estão
 * fisicamente no ponto. O cliente paga pelo celular e leva na hora, sem entrega.
 */
export default async function Mostruario({ params }: { params: Promise<{ ponto: string }> }) {
  const { ponto } = await params;
  if (!ehPonto(ponto)) notFound();
  const itens = (await getProductsPonto(ponto)).map(toView);
  const nome = PONTOS[ponto].nome;

  return (
    <main className="view wrap" style={{ display: "block", paddingBlock: "28px 80px" }}>
      <span className="eyebrow">Mostruário NUS · {nome}</span>
      <h1 className="display" style={{ margin: "6px 0 10px" }}>Gostou? Leve agora.</h1>
      <p style={{ color: "var(--muted)", maxWidth: "52ch", margin: "0 0 28px" }}>
        Escolha o modelo, pague com Pix ou cartão (até {STORE.parcelasMax}x) e mostre a confirmação ao vendedor.
        Sem frete e sem espera. <Link href="/historia" style={{ textDecoration: "underline" }}>Conheça a nossa história</Link>.
      </p>
      {itens.length === 0 && <p>Os modelos deste mostruário estão sendo repostos. <Link href="/colecao" style={{ textDecoration: "underline" }}>Veja a coleção no site</Link>.</p>}
      <div className="grid">
        {itens.map((p) => {
          const disp = (p.estoque ?? 0) > 0;
          return (
            <article key={p.slug} className={`card${disp ? "" : " soldout"}`}>
              <Link href={disp ? `/mostruario/${ponto}/comprar?modelo=${p.slug}` : `/produto/${p.slug}`} className="card-img" aria-label={p.nomeCompleto}>
                <Image src={p.imagem} alt={`Óculos ${p.nomeCompleto}`} fill sizes="(min-width:760px) 33vw, 50vw" />
                {!disp && <span className="chips"><span className="chip dark">Volta em breve</span></span>}
              </Link>
              <div className="card-info">
                <h3>{p.nomeCompleto}</h3>
                <span className="price">{brl(p.preco)}</span>
              </div>
              {disp && (
                <Link href={`/mostruario/${ponto}/comprar?modelo=${p.slug}`} className="btn btn-ink" style={{ marginTop: 10, height: 44, fontSize: 14 }}>
                  Comprar e levar <Icon name="arrow" />
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
