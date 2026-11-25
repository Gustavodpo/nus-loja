import { Suspense } from "react";
import { Collection } from "@/components/Collection";
import { getProducts } from "@/lib/catalog";
import { LEADS } from "@/lib/collection";
import { toView } from "@/lib/pricing";

export const metadata = { title: "Todos os modelos" };

export default async function Page() {
  const items = (await getProducts()).map(toView);
  return (
    <Suspense>
      <Collection linha="todos" items={items} lead={LEADS().todos} />
    </Suspense>
  );
}
