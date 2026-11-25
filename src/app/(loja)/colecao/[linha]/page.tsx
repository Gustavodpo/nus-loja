import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Collection } from "@/components/Collection";
import { getProducts } from "@/lib/catalog";
import { LEADS } from "@/lib/collection";
import { toView } from "@/lib/pricing";

export const generateStaticParams = () => [{ linha: "casual" }, { linha: "esportivo" }];

export async function generateMetadata({ params }: { params: Promise<{ linha: string }> }) {
  const { linha } = await params;
  return { title: linha === "casual" ? "Linha casual" : "Linha esportiva" };
}

export default async function Page({ params }: { params: Promise<{ linha: string }> }) {
  const { linha } = await params;
  if (linha !== "casual" && linha !== "esportivo") notFound();
  const items = (await getProducts()).map(toView);
  return (
    <Suspense>
      <Collection linha={linha} items={items} lead={LEADS()[linha]} />
    </Suspense>
  );
}
