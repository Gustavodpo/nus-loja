import { COLECOES } from "@/config/store";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { RastreioView } from "@/components/Rastreio";
import { BuyBox, Gallery } from "@/components/ProductDetail";
import { getProducts, getProductsCompra } from "@/lib/catalog";
import { brl } from "@/lib/format";
import { toView } from "@/lib/pricing";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = (await getProductsCompra()).map(toView).find((x) => x.slug === slug);
  if (!p) return {};
  if (p.slug === "teste-pagamento") return { title: p.nomeCompleto, robots: { index: false, follow: false } };
  return {
    title: p.nomeCompleto,
    description: `${p.descricao} ${brl(p.preco)} com frete grátis.`,
    openGraph: { images: [p.imagem] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const all = (await getProducts()).map(toView);
  const p = (await getProductsCompra()).map(toView).find((x) => x.slug === slug);
  if (!p) notFound();
  // Seletor de cor só junta produtos com o MESMO `grupo` (mesma armação, confirmada pelo Gusta).
  const familia = p.grupo ? all.filter((x) => x.grupo === p.grupo) : [p];
  const related = all.filter((x) => x.slug !== p.slug && (x.linha === p.linha || x.formato === p.formato)).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Óculos NUS ${p.nomeCompleto}`,
    image: p.imagem,
    description: p.descricao,
    brand: { "@type": "Brand", name: "NUS" },
    offers: { "@type": "Offer", priceCurrency: "BRL", price: p.preco.toFixed(2), availability: p.estoque === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
  };

  return (
    <>
      <RastreioView slug={p.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap crumbs">
        <Link href="/">Início</Link>/
        {p.colecao ? <Link href={`/colecao/${p.colecao}`}>{COLECOES[p.colecao].nome}</Link> : <Link href="/colecao">Coleção</Link>}/
        <span style={{ color: "var(--ink)" }}>{p.nomeCompleto}</span>
      </div>
      <section className="wrap pdp">
        <Gallery key={p.slug} p={p} />
        <BuyBox key={p.slug + "-buy"} p={p} familia={familia} />
      </section>
      <section className="sec" style={{ paddingTop: 24 }}>
        <div className="wrap">
          <div className="sec-head">
            <div><div className="eyebrow">Combina com você</div><h2 className="h2">Veja também</h2></div>
            <Link className="link-arrow" href="/colecao">Ver todos <Icon name="arrow" /></Link>
          </div>
          <div className="grid">{related.map((x) => <ProductCard key={x.slug} p={x} />)}</div>
        </div>
      </section>
    </>
  );
}
