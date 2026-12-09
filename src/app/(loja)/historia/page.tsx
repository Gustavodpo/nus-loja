import Link from "next/link";
import { Historia } from "@/components/Historia";
import { Icon, Sun } from "@/components/icons";
import { ShareFriends } from "@/components/ShareFriends";
import { STORE } from "@/config/store";
import { env } from "@/lib/env";

export const metadata = {
  title: "Nossa história",
  description: "NUS: porque Jesus se entregou por inteiro por nós. SUN: porque o sol é fonte de vida e luz.",
};

export default function Page() {
  const url = env.siteUrl.replace(/\/$/, "") + "/historia";
  return (
    <>
      <section className="col-hero wrap">
        <div className="eyebrow">Sobre a NUS</div>
        <h1 className="display">Mais que <span className="serif">óculos</span></h1>
      </section>
      <div className="wrap" style={{ paddingBottom: 96 }}>
        <Historia />
        <Link href="/colecao" className="btn btn-ink" style={{ marginTop: 40 }}>Ver os modelos <Icon name="arrow" /></Link>
      </div>
      <section className="mani" id="indicar">
        <Sun className="bigsun" />
        <div className="wrap">
          <div className="eyebrow" style={{ color: "#7E776B" }}>Indique um amigo</div>
          <h2 className="display">Passe a <em>luz adiante.</em></h2>
          <p>Conhece alguém que precisa conhecer essa história? Indique a NUS pra um amigo. Cada pessoa que chega ajuda a levar mais luz, porque parte dos lucros vai pra caridade.</p>
          <ShareFriends url={url} label="Indicar pelo WhatsApp" />
          <p style={{ fontSize: 14 }}>{STORE.assinatura} · <a href={`https://instagram.com/${STORE.instagram}`} style={{ color: "var(--sun)" }}>@{STORE.instagram}</a></p>
        </div>
      </section>
    </>
  );
}
