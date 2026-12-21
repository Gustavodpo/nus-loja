import { notFound, redirect } from "next/navigation";
import { Checkout } from "@/components/Checkout";
import { PONTOS, ehPonto } from "@/config/pontos";
import { getProductsPonto } from "@/lib/catalog";
import { toView } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comprar no mostruário", robots: { index: false } };

/** Checkout de um modelo do mostruário: sem sacola, sem endereço, sem frete. */
export default async function Comprar({ params, searchParams }: { params: Promise<{ ponto: string }>; searchParams: Promise<{ modelo?: string }> }) {
  const { ponto } = await params;
  const { modelo } = await searchParams;
  if (!ehPonto(ponto)) notFound();
  const p = (await getProductsPonto(ponto)).find((x) => x.slug === modelo);
  if (!p || !p.estoque) redirect(`/mostruario/${ponto}`);
  return (
    <Checkout
      retirada={{ ponto, nome: PONTOS[ponto].nome, texto: PONTOS[ponto].retirada, voltar: `/mostruario/${ponto}` }}
      itensFixos={[{ p: toView(p), qtd: 1 }]}
    />
  );
}
