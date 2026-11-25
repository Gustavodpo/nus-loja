import Link from "next/link";
import { Historia } from "@/components/Historia";
import { Icon } from "@/components/icons";

export const metadata = {
  title: "Nossa história",
  description: "NUS: porque Jesus se entregou por inteiro por nós. SUN: porque o sol é fonte de vida e luz.",
};

export default function Page() {
  return (
    <>
      <section className="col-hero wrap">
        <div className="eyebrow">Sobre a NUS</div>
        <h1 className="display">Você faz parte de algo <span className="serif">maior</span></h1>
      </section>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <Historia />
        <Link href="/colecao" className="btn btn-ink" style={{ marginTop: 40 }}>Ver os modelos <Icon name="arrow" /></Link>
      </div>
    </>
  );
}
