import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Collection } from "@/components/Collection";
import { COLECOES, type Colecao } from "@/config/store";
import { getProducts } from "@/lib/catalog";
import { LEADS } from "@/lib/collection";
import { toView } from "@/lib/pricing";

const ehColecao = (s: string): s is Colecao => s in COLECOES;

export const generateStaticParams = () => (Object.keys(COLECOES) as Colecao[]).map((linha) => ({ linha }));

export async function generateMetadata({ params }: { params: Promise<{ linha: string }> }) {
  const { linha } = await params;
  return { title: ehColecao(linha) ? `Coleção ${COLECOES[linha].nome}` : "Coleção" };
}

export default async function Page({ params }: { params: Promise<{ linha: string }> }) {
  const { linha } = await params;
  if (!ehColecao(linha)) notFound();
  const items = (await getProducts()).map(toView);
  return (
    <Suspense>
      <Collection linha={linha} items={items} lead={LEADS()[linha]} />
    </Suspense>
  );
}
