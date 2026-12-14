import { Suspense } from "react";
import { Collection } from "@/components/Collection";
import { CAMPANHA } from "@/config/campanha";
import { getProducts, ultimaLeva } from "@/lib/catalog";
import { toView } from "@/lib/pricing";

export const metadata = { title: `Coleção ${CAMPANHA.nome}` };

/** Modelos da última leva (botão da campanha da home). */
export default async function Page() {
  const items = ultimaLeva((await getProducts()).map(toView));
  return (
    <Suspense>
      <Collection linha="novidades" items={items} lead={`A nova coleção ${CAMPANHA.nome}: os modelos que acabaram de chegar, nas linhas Solis, Aurora, Vanguard e Noir. Frete grátis pra todo o Brasil.`} />
    </Suspense>
  );
}
