import { Suspense } from "react";
import { Collection } from "@/components/Collection";
import { getProducts, ultimaLeva } from "@/lib/catalog";
import { toView } from "@/lib/pricing";

export const metadata = { title: "Nova coleção" };

/** Modelos da última leva (botão da campanha da home). */
export default async function Page() {
  const items = ultimaLeva((await getProducts()).map(toView));
  return (
    <Suspense>
      <Collection linha="novidades" items={items} lead="Os modelos que acabaram de chegar, nas quatro coleções. Frete grátis pra todo o Brasil." />
    </Suspense>
  );
}
