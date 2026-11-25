import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Icon } from "@/components/icons";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="view wrap legal">
        <div className="eyebrow">Erro 404</div>
        <h1 className="display">Essa página tomou sol demais</h1>
        <p>Não achamos o que você procurou. Que tal ver os modelos?</p>
        <Link href="/colecao" className="btn btn-ink">Ver modelos <Icon name="arrow" /></Link>
      </main>
      <Footer />
    </>
  );
}
